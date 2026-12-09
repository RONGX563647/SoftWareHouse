#!/usr/bin/env node
/**
 * Complexity gate. Runs the focused ESLint config only when TS/TSX sources
 * exist, so the gate can be adopted before the monorepo is fully scaffolded.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const ignored = new Set(["node_modules", ".next", "dist", "coverage", "generated", "ci"]);

function hasTs(dir, depth = 0) {
  if (depth > 8 || !existsSync(dir)) return false;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && hasTs(full, depth + 1)) return true;
    if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name) && !/\.d\.ts$/.test(entry.name)) {
      return true;
    }
  }
  return false;
}

const targets = ["apps", "packages"]
  .map((dir) => ({ dir, full: path.join(root, dir) }))
  .filter((target) => existsSync(target.full) && hasTs(target.full));

if (!targets.length) {
  console.log("[complexity-gate] skip: no apps/ or packages/ TypeScript sources found");
  process.exit(0);
}

const args = [
  "exec",
  "eslint",
  ...targets.map((target) => target.dir),
  "--config",
  "eslint.gates.mjs",
  "--max-warnings",
  "0",
];

const result = spawnSync(pnpm, args, {
  cwd: root,
  stdio: "inherit",
  env: process.env,
  shell: process.platform === "win32",
});
if (result.error) {
  console.error(`[complexity-gate] failed to run ESLint: ${result.error.message}`);
  process.exit(1);
}
if (result.status !== 0) {
  console.error("\n[complexity-gate] ✖ complexity or size threshold exceeded");
  process.exit(result.status || 1);
}

console.log("[complexity-gate] ✓ complexity and file-size thresholds passed");
