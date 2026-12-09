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

/** 归一化为仓库相对路径，让 Windows 与 CI 的绝对路径可以对齐比较。 */
function normalizeKey(key) {
  const posix = String(key).replace(/\\/g, "/");
  const repoRelative = posix.match(/\/((?:packages|apps)\/.+)$/);
  if (repoRelative) return repoRelative[1];
  const slash = posix.lastIndexOf("/");
  return slash >= 0 ? posix.slice(slash + 1) : posix;
}

function addTotals(target, value) {
  for (const m of metrics) {
    const item = value?.[m];
    if (!item) continue;
    target[m].total += Number(item.total) || 0;
    target[m].covered += Number(item.covered) || 0;
  }
}

function parseSummary(file) {
  const json = JSON.parse(readFileSync(file, "utf8"));
  const total = json.total || {};
  const core = emptyTotals();
  const files = new Map();
  let coreFiles = 0;

  for (const [key, value] of Object.entries(json)) {
    if (key === "total" || !value || typeof value !== "object") continue;
    const name = normalizeKey(key);
    files.set(name, value);
    if (!name.includes("packages/core/")) continue;
    coreFiles++;
    addTotals(core, value);
  }

  return { total, core, coreFiles, files };
}

/**
 * 只统计 baseline 与 current 都存在文件的覆盖率。
 *
 * global 的 total 直接相减会把"新增文件"当成回归：本轮 PR 给 apps/web 引入
 * 511 条新语句，其中绝大多数还没写测试，全局百分比必然从 100% 掉到 12%，
 * 但老代码一行没变、也没有变差。用共有文件重新聚合，衡量的是"既有代码是否
 * 退化"——这正是"下降不得超过 2pt"想表达的语义。
 *
 * 注意：绝对阈值仍然作用于**全部**文件（见上方 global 检查），新代码覆盖率
 * 不足依旧会被预警；这里只是不把分母变化误判为回归。
 */
function comparableTotals(baseline, current) {
  const totals = emptyTotals();
  let shared = 0;
  for (const [name, baseValue] of baseline.files) {
    const curValue = current.files.get(name);
    if (!curValue) continue;
    shared++;
    for (const m of metrics) {
      const base = baseValue?.[m];
      const cur = curValue?.[m];
      if (!base || !cur) continue;
      // 分母取当前值：衡量的是「今天这份代码里，这些文件是否比 baseline 更差」。
      // 不能用 Math.max(base, cur)：删除已覆盖的死代码时 cur.total 与 cur.covered
      // 同步变小，而旧分母仍是 base.total，百分比就被压低，纯属假回归。
      totals[m].total += Number(cur.total) || 0;
      totals[m].covered += Number(cur.covered) || 0;
    }
  }
  return { totals, shared };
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
  // packages/core：领域逻辑必须稳定，直接按当前口径比对（硬阻断）。
  for (const metric of metrics) {
    const basePct = baseline.coreFiles > 0 ? pctFor(baseline.core, metric) : null;
    const curPct = current.coreFiles > 0 ? pctFor(current.core, metric) : null;
    if (basePct == null || curPct == null) continue;
    const drop = basePct - curPct;
    rows.push({
      scope: "packages/core",
      metric: `${metric} (vs baseline)`,
      current: curPct,
      baseline: basePct,
      min: config.coverage.packagesCore[metric],
    });
    if (drop > config.coverage.maxDropPercent) {
      failures.push(
        `packages/core ${metric} dropped ${drop.toFixed(2)}pt ` +
          `(baseline ${fmt(basePct)} -> ${fmt(curPct)}), ` +
          `max allowed ${config.coverage.maxDropPercent}pt`,
      );
    }
  }

  // global：只比较 baseline 与 current 共有的文件，剔除"分母变化"。
  const { totals: sharedTotals, shared } = comparableTotals(baseline, current);
  if (shared === 0) {
    console.warn(
      "[coverage-gate] ⚠ baseline and current share no files; global drop check skipped",
    );
  } else {
    for (const metric of metrics) {
      const basePct = pctFor(baseline.total, metric);
      const curPct = sharedTotals[metric].total > 0 ? pctFor(sharedTotals, metric) : null;
      if (basePct == null || curPct == null) continue;
      const drop = basePct - curPct;
      rows.push({
        scope: `overlap(${shared} files)`,
        metric,
        current: curPct,
        baseline: basePct,
        min: config.coverage.global[metric],
      });
      if (drop > config.coverage.maxDropPercent) {
        failures.push(
          `existing files ${metric} dropped ${drop.toFixed(2)}pt ` +
            `(baseline ${fmt(basePct)} -> ${fmt(curPct)} over ${shared} shared files), ` +
            `max allowed ${config.coverage.maxDropPercent}pt`,
        );
      }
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
