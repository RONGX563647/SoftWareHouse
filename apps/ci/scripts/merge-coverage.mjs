#!/usr/bin/env node
/**
 * Merge per-package coverage summaries into one repo-level summary.
 *
 * Why this exists:
 *   `pnpm turbo run test -- --coverage` runs Vitest once per package. When every
 *   package points `reportsDirectory` at the repo-root `coverage/`, the last
 *   package to finish wins and the merged summary silently loses the others.
 *   The gate then compares an incomplete summary against the main baseline and
 *   reports fake regressions (or fake passes).
 *
 * Each package now writes to its own `coverage/coverage-summary.json` (Vitest
 * default, resolved relative to the package). This script sums them into the
 * repo-root summary consumed by `compare-coverage.mjs`.
 *
 * Usage:
 *   node apps/ci/scripts/merge-coverage.mjs [--out <path>]
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const config = JSON.parse(readFileSync(path.join(root, "apps/ci/gates.config.json"), "utf8"));
const metrics = ["statements", "branches", "functions", "lines"];

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

const outPath = path.resolve(root, arg("out", config.coverage.summaryPath));

/** package 目录下的 coverage/coverage-summary.json 是 Vitest 默认位置。 */
function listSummaries() {
  const found = [];
  for (const group of ["packages", "apps"]) {
    const base = path.join(root, group);
    if (!existsSync(base)) continue;
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const file = path.join(base, entry.name, "coverage", "coverage-summary.json");
      if (existsSync(file)) found.push(file);
    }
  }
  return found;
}

function emptyMetric() {
  return { total: 0, covered: 0, skipped: 0 };
}

function addMetric(target, source) {
  if (!source || typeof source !== "object") return;
  target.total += Number(source.total) || 0;
  target.covered += Number(source.covered) || 0;
  target.skipped += Number(source.skipped) || 0;
}

function withPct(metric) {
  const pct = metric.total > 0 ? Math.round((metric.covered / metric.total) * 10000) / 100 : 100;
  return { ...metric, pct };
}

function merge() {
  const files = listSummaries();
  if (files.length === 0) {
    console.error(
      "[merge-coverage] ✖ no coverage-summary.json found under packages/*/coverage or apps/*/coverage",
    );
    console.error("[merge-coverage]   run `pnpm turbo run test -- --coverage` first");
    process.exit(1);
  }

  const merged = new Map();
  const totals = Object.fromEntries(metrics.map((m) => [m, emptyMetric()]));

  for (const file of files) {
    const json = JSON.parse(readFileSync(file, "utf8"));
    const packageRoot = path.resolve(path.dirname(file), "..", "..");
    for (const [key, value] of Object.entries(json)) {
      if (key === "total" || !value || typeof value !== "object") continue;
      // Vitest 会写出绝对路径；统一成仓库相对路径，避免 Windows/CI 路径差异。
      const absolute = path.isAbsolute(key) ? key : path.resolve(packageRoot, key);
      if (merged.has(absolute)) continue;
      merged.set(absolute, value);
      for (const m of metrics) addMetric(totals[m], value[m]);
    }
  }

  const summary = {
    total: Object.fromEntries(metrics.map((m) => [m, withPct(totals[m])])),
  };
  for (const [file, value] of merged) summary[file] = value;

  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(summary, null, 2)}\n`, "utf8");

  console.log(`[merge-coverage] merged ${files.length} package summaries:`);
  for (const file of files) console.log(`  - ${path.relative(root, file)}`);
  console.log(
    `[merge-coverage] wrote ${path.relative(root, outPath)} (${merged.size} files, ` +
      `statements ${summary.total.statements.pct}%)`,
  );
}

merge();
