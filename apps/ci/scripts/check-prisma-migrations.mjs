#!/usr/bin/env node
/**
 * Prisma schema / migration drift gate.
 *
 * PR mode (default): replay migrations on a shadow database and compare
 * the resulting schema with schema.prisma. Requires a disposable PostgreSQL
 * database via PRISMA_SHADOW_DATABASE_URL.
 *
 * Strict mode (nightly / main): apply migrations to a fresh database, then
 * diff that database against schema.prisma. Requires DATABASE_URL.
 *
 * Usage:
 *   node apps/ci/scripts/check-prisma-migrations.mjs
 *   PRISMA_STRICT=1 DATABASE_URL=... node apps/ci/scripts/check-prisma-migrations.mjs
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const config = JSON.parse(readFileSync(path.join(root, "apps/ci/gates.config.json"), "utf8"));
const prisma = config.prisma;
const schema = path.resolve(root, process.env.PRISMA_SCHEMA || prisma.schema);
const migrations = path.resolve(root, process.env.PRISMA_MIGRATIONS || prisma.migrations);
const strict = process.env[prisma.strictEnv] === "1" || process.argv.includes("--strict");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

function packageRootFor(file) {
  let dir = path.dirname(file);
  while (dir !== path.dirname(dir)) {
    if (existsSync(path.join(dir, "package.json"))) return dir;
    dir = path.dirname(dir);
  }
  return root;
}
const prismaCwd = packageRootFor(schema);

function fail(message) {
  console.error(`\n[prisma-gate] ✖ ${message}`);
  process.exit(1);
}

function withSchema(url, schemaName) {
  const parsed = new URL(url);
  parsed.searchParams.set("schema", schemaName);
  return parsed.toString();
}

function deriveApplyUrl(shadowUrl) {
  const parsed = new URL(shadowUrl);
  const current = parsed.pathname.replace(/^\//, "") || "postgres";
  if (!current.endsWith("_deploy")) parsed.pathname = `/${current}_deploy`;
  parsed.searchParams.set("schema", "public");
  return parsed.toString();
}

function run(args, label, envOverride) {
  console.log(`\n[prisma-gate] $ pnpm ${args.join(" ")}`);
  const result = spawnSync(pnpm, ["exec", "prisma", ...args], {
    cwd: prismaCwd,
    stdio: "inherit",
    env: { ...process.env, ...envOverride },
    shell: process.platform === "win32",
  });
  if (result.error) fail(`${label}: ${result.error.message}`);
  if (result.status !== 0) fail(`${label}: prisma exited with code ${result.status}`);
}

if (!existsSync(schema)) {
  console.log(`[prisma-gate] skip: schema not found at ${schema}`);
  process.exit(0);
}
if (!existsSync(migrations)) {
  fail(`schema exists but migrations are missing at ${migrations}`);
}

if (strict) {
  const databaseUrl = process.env[prisma.databaseUrlEnv];
  if (!databaseUrl) fail(`${prisma.databaseUrlEnv} is required in strict mode`);
  run(["migrate", "deploy", "--schema", schema], "migrate deploy");
  run([
    "migrate",
    "diff",
    "--from-url",
    databaseUrl,
    "--to-schema-datamodel",
    schema,
    "--exit-code",
  ], "migrate diff (database -> schema)");
  console.log("\n[prisma-gate] ✓ migrations apply cleanly and match schema.prisma");
  process.exit(0);
}

const shadowUrl = process.env[prisma.shadowDatabaseEnv];
if (!shadowUrl) {
  fail(
    `${prisma.shadowDatabaseEnv} is required. Start a disposable PostgreSQL database ` +
      "(see apps/ci/README.md) or run with PRISMA_STRICT=1 and DATABASE_URL against a fresh database."
  );
}

run([
  "migrate",
  "diff",
  "--from-migrations",
  migrations,
  "--to-schema-datamodel",
  schema,
  "--shadow-database-url",
  shadowUrl,
  "--exit-code",
], "migrate diff (migrations -> schema)");

// 仅"迁移文件 vs schema"一致还不够：语法正确但无法在真实库上执行的迁移
//（例如依赖未启用的扩展、先 DROP 后 ADD 同名约束）只会在 deploy 时炸。
// 因此在一个全新的数据库上真实执行 migrate deploy，再对比结果与 schema。
if (process.env[prisma.applyEnv] === "1") {
  // --from-migrations 会在 shadow 库的 public schema 留下对象，复用会撞 P3005。
  // 换一个独立数据库（默认由 shadow 库名加 _deploy 后缀派生）从零 deploy，
  // 避免依赖 migrate reset（交互式破坏性命令在 CI 中不可用）。
  const applyUrl =
    process.env[prisma.applyDatabaseUrlEnv] || withSchema(deriveApplyUrl(shadowUrl), "public");
  run(
    ["migrate", "deploy", "--schema", schema],
    "migrate deploy (fresh database)",
    { [prisma.databaseUrlEnv]: applyUrl }
  );
  run(
    [
      "migrate",
      "diff",
      "--from-url",
      applyUrl,
      "--to-schema-datamodel",
      schema,
      "--exit-code",
    ],
    "migrate diff (deployed database -> schema)"
  );
  console.log("\n[prisma-gate] ✓ migrations apply cleanly on a real database");
}

console.log("\n[prisma-gate] ✓ no schema drift detected");
