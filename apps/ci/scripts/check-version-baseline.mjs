#!/usr/bin/env node
/**
 * Version baseline gate.
 *
 * Enforces the decisions documented in 02-技术选型与版本基线:
 *  - Node 24 + pnpm 10
 *  - frozen lockfile present
 *  - production dependencies use exact versions (no latest / * / ^ / ~)
 *  - Next 16, React 19.2, Prisma 6, TypeScript 5 when present
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const config = JSON.parse(readFileSync(path.join(root, "apps/ci/gates.config.json"), "utf8"));
const rootPkgPath = path.join(root, "package.json");

if (!existsSync(rootPkgPath)) {
  console.log("[version-gate] skip: package.json not found");
  process.exit(0);
}

const failures = [];
const warnings = [];
const rootPkg = JSON.parse(readFileSync(rootPkgPath, "utf8"));

const manager = String(rootPkg.packageManager || "");
if (!manager.startsWith(`pnpm@${config.pnpm}.`)) {
  failures.push(`packageManager must be pnpm@${config.pnpm}.x (found "${manager || "missing"}")`);
}

const nodeRange = String(rootPkg.engines?.node || "");
if (!nodeRange.includes(String(config.node))) {
  failures.push(`engines.node must target Node ${config.node} (found "${nodeRange || "missing"}")`);
}

if (!existsSync(path.join(root, "pnpm-lock.yaml"))) {
  failures.push("pnpm-lock.yaml is missing; CI requires pnpm install --frozen-lockfile");
}

function collectPackageJson(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(dir, entry.name, "package.json");
    if (existsSync(file)) out.push({ file, rel: path.relative(root, file) });
  }
  return out;
}

const packages = [
  { file: rootPkgPath, rel: "package.json" },
  ...collectPackageJson(path.join(root, "apps")),
  ...collectPackageJson(path.join(root, "packages")),
];

const rangePattern = /(^latest$)|(^\*$)|(^\^)|(^~)/;
const majorChecks = [
  ["next", /^16\./],
  ["react", /^19\.2\./],
  ["react-dom", /^19\.2\./],
  ["prisma", /^6\./],
  ["@prisma/client", /^6\./],
  ["typescript", /^5\./],
];

for (const pkg of packages) {
  let json;
  try {
    json = JSON.parse(readFileSync(pkg.file, "utf8"));
  } catch (error) {
    failures.push(`${pkg.rel}: invalid JSON (${error.message})`);
    continue;
  }
  const deps = { ...(json.dependencies || {}) };
  for (const [name, version] of Object.entries(deps)) {
    if (/^(workspace|catalog|link|file):/.test(String(version))) continue;
    if (rangePattern.test(String(version))) {
      failures.push(`${pkg.rel}: dependency "${name}" uses non-exact version "${version}"`);
    }
  }
  for (const [name, pattern] of majorChecks) {
    const version = deps[name];
    if (version && !pattern.test(String(version))) {
      failures.push(`${pkg.rel}: ${name} must stay on ${pattern.source} (found "${version}")`);
    }
  }
}

if (warnings.length) warnings.forEach((w) => console.warn(`[version-gate] ⚠ ${w}`));
if (failures.length) {
  failures.forEach((f) => console.error(`[version-gate] ✖ ${f}`));
  process.exit(1);
}

console.log("[version-gate] ✓ Node/pnpm, lockfile and production versions match the baseline");
