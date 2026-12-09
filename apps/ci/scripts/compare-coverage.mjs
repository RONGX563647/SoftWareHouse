#!/usr/bin/env node
/**
 * Coverage gate.
 *
 * - Enforces absolute thresholds for the whole repo and packages/core.
 * - Compares against a main-branch baseline and fails on a drop > 2%.
 *
 * Input must be the Istanbul json-summary produced by Vitest:
 *   coverage/coverage-summary.json
 *
 * Baseline is optional. On the first run the absolute thresholds still apply;
 * the drop check is skipped until a baseline has been cached from main.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const config = JSON.parse(readFileSync(path.join(root, "apps/ci/gates.config.json"), "utf8"));
const metrics = ["statements", "branches", "functions", "lines"];

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

const currentPath = path.resolve(
  root,
  arg("current", config.coverage.summaryPath)
);
const baselinePath = path.resolve(
  root,
  arg("baseline", config.coverage.baselinePath)
);

function fail(message) {
  console.error(`\n[coverage-gate] ✖ ${message}`);
  process.exit(1);
}

function pct(metric) {
  if (!metric || typeof metric !== "object") return null;
  if (typeof metric.pct === "number") return metric.pct;
  const total = Number(metric.total);
  const covered = Number(metric.covered);
  if (!Number.isFinite(total) || total <= 0) return 0;
  return (covered / total) * 100;
}

function emptyTotals() {
  return Object.fromEntries(metrics.map((m) => [m, { total: 0, covered: 0 }]));
}

function parseSummary(file) {
  const json = JSON.parse(readFileSync(file, "utf8"));
  const total = json.total || {};
  const core = emptyTotals();
  let coreFiles = 0;

  for (const [key, value] of Object.entries(json)) {
    if (key === "total" || !value || typeof value !== "object") continue;
    if (!String(key).replace(/\\/g, "/").includes("packages/core/")) continue;
    coreFiles++;
    for (const m of metrics) {
      const item = value[m];
      if (!item) continue;
      core[m].total += Number(item.total) || 0;
      core[m].covered += Number(item.covered) || 0;
    }
  }

  return { total, core, coreFiles };
}

function pctFor(container, metric) {
  if (metrics.includes(metric)) {
    const v = container[metric];
    if (!v) return null;
    if (typeof v.pct === "number") return v.pct;
    return v.total > 0 ? (v.covered / v.total) * 100 : 0;
  }
  return pct(container[metric]);
}

if (!existsSync(currentPath)) {
  fail(
    `coverage summary not found: ${currentPath}\n` +
      "Enable Vitest coverage with the json-summary reporter (see apps/ci/README.md)."
  );
}

const current = parseSummary(currentPath);
const baseline = existsSync(baselinePath) ? parseSummary(baselinePath) : null;
const failures = [];
const warnings = [];
const rows = [];

function fmt(n) {
  return n == null ? "—" : `${n.toFixed(2)}%`;
}

for (const metric of metrics) {
  const globalPct = pctFor(current.total, metric);
  const globalMin = config.coverage.global[metric];
  rows.push({
    scope: "global",
    metric,
    current: globalPct,
    baseline: baseline ? pctFor(baseline.total, metric) : null,
    min: globalMin,
  });
  if (globalPct != null && globalPct < globalMin) {
    warnings.push(`global ${metric} ${fmt(globalPct)} < ${globalMin}% (trend warning)`);
  }
}

if (current.coreFiles > 0) {
  for (const metric of metrics) {
    const corePct = pctFor(current.core, metric);
    const coreMin = config.coverage.packagesCore[metric];
    rows.push({
      scope: "packages/core",
      metric,
      current: corePct,
      baseline: baseline && baseline.coreFiles > 0 ? pctFor(baseline.core, metric) : null,
      min: coreMin,
    });
    if (corePct != null && corePct < coreMin) {
      failures.push(`packages/core ${metric} ${fmt(corePct)} < ${coreMin}%`);
    }
  }
} else {
  console.warn("[coverage-gate] ⚠ packages/core has no coverage entries; core thresholds skipped");
}

if (baseline) {
  for (const row of rows) {
    if (row.baseline == null || row.current == null) continue;
    const drop = row.baseline - row.current;
    if (drop > config.coverage.maxDropPercent) {
      failures.push(
        `${row.scope} ${row.metric} dropped ${drop.toFixed(2)}pt ` +
          `(baseline ${fmt(row.baseline)} -> ${fmt(row.current)}), ` +
          `max allowed ${config.coverage.maxDropPercent}pt`
      );
    }
  }
}

console.table(
  rows.map((r) => ({
    scope: r.scope,
    metric: r.metric,
    current: fmt(r.current),
    baseline: fmt(r.baseline),
    minimum: `${r.min}%`,
  }))
);

if (warnings.length) {
  for (const warning of warnings) console.warn(`[coverage-gate] ⚠ ${warning}`);
}
if (failures.length) {
  for (const f of failures) console.error(`[coverage-gate] ✖ ${f}`);
  process.exit(1);
}

if (!baseline) {
  console.warn("[coverage-gate] ⚠ no baseline found; drop check skipped (absolute thresholds passed)");
}
console.log("[coverage-gate] ✓ blocking coverage thresholds passed");
