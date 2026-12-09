#!/usr/bin/env node
/**
 * Architecture boundary gate using dependency-cruiser.
 * Fails on forbidden dependency directions, deep package imports and cycles.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

if (!existsSync(path.join(root, "apps")) || !existsSync(path.join(root, "packages"))) {
  console.log("[architecture-gate] skip: apps/ or packages/ not found");
  process.exit(0);
}

const result = spawnSync(
  pnpm,
  [
    "--filter",
    "@softfactory/ci",
    "exec",
    "depcruise",
    "../../apps",
    "../../packages",
    "--config",
    "./configs/dependency-cruiser.cjs",
    "--output-type",
    "err",
  ],
  { cwd: root, stdio: "inherit", env: process.env, shell: process.platform === "win32" }
);

if (result.error) {
  console.error(`[architecture-gate] failed to run dependency-cruiser: ${result.error.message}`);
  process.exit(1);
}
if (result.status !== 0) {
  console.error("\n[architecture-gate] ✖ forbidden dependency direction or cycle detected");
  process.exit(result.status || 1);
}

console.log("[architecture-gate] ✓ architecture boundaries are clean");
