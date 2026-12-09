#!/usr/bin/env node
/**
 * 分层漏洞过滤（多模态静态扫描）。
 *
 * 分层：
 *   L1 secrets    硬编码凭据        -> block
 *   L2 code      危险代码写法        -> block
 *   L3 deps      依赖漏洞（见 ci.yml 的 audit / OSV / dependency-review）
 *   L4 infra     容器与代理配置      -> block
 *
 * 本脚本负责 L1/L2/L4 的源码扫描；L3 由独立工具执行，二者在 CI 中并行，
 * 任一层失败都会阻塞合入。
 *
 * 用法：
 *   node apps/ci/security/scan.mjs            # 人类可读报告
 *   node apps/ci/security/scan.mjs --json     # 机器可读
 *   node apps/ci/security/scan.mjs --tracked  # 只扫描 git 跟踪的文件（CI 推荐）
 */
import { execFileSync } from "node:child_process";
import {
  closeSync,
  existsSync,
  fstatSync,
  openSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_RULES, CODE_RULES, INFRA_RULES, SECRET_RULES } from "./patterns.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const config = JSON.parse(readFileSync(path.join(here, "rules.json"), "utf8"));

const args = new Set(process.argv.slice(2));
const asJson = args.has("--json");
const trackedOnly = args.has("--tracked");

const MAX_BYTES = 2 * 1024 * 1024;
const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "coverage",
  ".turbo",
  ".idea",
  ".workbuddy",
]);

/** 把全局 ignorePaths 的 glob 简化成正则（只支持 ** 与 *）。 */
function globToRegExp(glob) {
  const escaped = glob
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "\u0000")
    .replace(/\*/g, "[^/]*")
    .replace(/\u0000/g, ".*");
  return new RegExp(`^${escaped}$`);
}

const ignoreMatchers = (config.ignorePaths || []).map((g) => globToRegExp(g));
const allowlist = (config.allowlist || []).map((entry) => ({
  ...entry,
  pathMatcher: globToRegExp(entry.path),
}));

const relOf = (abs) => path.relative(root, abs).split(path.sep).join("/");

function isIgnored(rel) {
  return ignoreMatchers.some((re) => re.test(rel));
}

function collectTracked() {
  const out = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" });
  return out
    .split("\u0000")
    .filter(Boolean)
    .map((rel) => path.join(root, rel))
    .filter((abs) => existsSync(abs) && statSync(abs).isFile());
}

function collectWalk(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") && entry.name !== ".github") {
      if (entry.name !== ".env.example") continue;
    }
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectWalk(full, acc);
    else if (entry.isFile()) acc.push(full);
  }
  return acc;
}

function languageOf(rel) {
  const base = path.basename(rel);
  if (/^Dockerfile/.test(base)) return "Dockerfile";
  const ext = path.extname(rel).replace(".", "").toLowerCase();
  if (ext === "ts" || ext === "tsx" || ext === "js" || ext === "mjs" || ext === "cjs") return ext;
  if (ext === "jsx") return "jsx";
  if (ext === "yml" || ext === "yaml") return "yaml";
  if (ext === "conf") return "conf";
  return ext || "text";
}

function isAllowed(ruleId, rel) {
  return allowlist.some(
    (entry) =>
      entry.rule === ruleId &&
      entry.pathMatcher.test(rel) &&
      (!entry.expires || new Date(entry.expires) >= new Date())
  );
}

function layerOf(ruleId) {
  return ruleId.split("/")[0];
}

/** 返回 [{ruleId, severity, path, line, snippet}]。 */
function scanFile(abs) {
  const rel = relOf(abs);
  if (isIgnored(rel)) return [];
  let text;
  try {
    // 用同一个 fd 取大小与内容，避免 stat 后再按路径打开（TOCTOU 竞态）。
    const fd = openSync(abs, "r");
    try {
      if (fstatSync(fd).size > MAX_BYTES) return [];
      text = readFileSync(fd, "utf8");
    } finally {
      closeSync(fd);
    }
  } catch {
    return [];
  }
  if (text.includes("\u0000")) return []; // 二进制

  const lang = languageOf(rel);
  const lines = text.split(/\r?\n/);
  const findings = [];

  // dev/CI 的本地数据库口令是有意为之，不是泄露；只对生产类 compose 检查。
  const isDevCompose =
    rel.startsWith(".github/workflows/") ||
    /docker-compose\.(dev|test|ci)\.ya?ml$/.test(rel) ||
    /\.example$/.test(rel);

  for (const rule of ALL_RULES) {
    if (rule.lang && !rule.lang.includes(lang)) continue;
    if (rule.id === "infra/compose-default-password" && isDevCompose) continue;
    if (rule.fileLevel) continue; // 文件级规则在下方单独判定
    // 每条规则逐行匹配，便于定位；多行模式在单行上仍可命中。
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!rule.pattern.test(line)) continue;
      rule.pattern.lastIndex = 0; // 防止 /g 状态残留
      if (isAllowed(rule.id, rel)) continue;
      findings.push({
        ruleId: rule.id,
        severity: rule.severity,
        description: rule.description,
        path: rel,
        line: i + 1,
        snippet: line.trim().slice(0, 160),
      });
    }
  }

  // nginx 安全头属于文件级判定，不能逐行。
  const nginxRule = INFRA_RULES.find((r) => r.id === "infra/nginx-missing-security-headers");
  if (nginxRule && lang === "conf" && nginxRule.pattern.test(text)) {
    const hasHeaders =
      /X-Content-Type-Options/i.test(text) &&
      /X-Frame-Options|frame-ancestors/i.test(text) &&
      /Content-Security-Policy|Referrer-Policy/i.test(text);
    if (!hasHeaders && !isAllowed(nginxRule.id, rel)) {
      findings.push({
        ruleId: nginxRule.id,
        severity: nginxRule.severity,
        description: nginxRule.description,
        path: rel,
        line: 0,
        snippet: "缺少 X-Content-Type-Options / X-Frame-Options / CSP",
      });
    }
  }

  return findings;
}

function severityRank(s) {
  return { critical: 0, high: 1, medium: 2, moderate: 2, low: 3 }[s] ?? 9;
}

const files = trackedOnly ? collectTracked() : collectWalk(root);
const findings = files.flatMap(scanFile).sort((a, b) => {
  const bySeverity = severityRank(a.severity) - severityRank(b.severity);
  if (bySeverity !== 0) return bySeverity;
  return a.path.localeCompare(b.path) || a.line - b.line;
});

const blocking = findings.filter((f) => {
  const layer = layerOf(f.ruleId);
  const policy = config.layers[layer];
  if (!policy || !policy.block) return true;
  if (policy.block === true) return true;
  return policy.block.includes(f.severity);
});

const byLayer = (list, rules) => rules.filter((r) => list.some((f) => f.ruleId === r.id)).length;

if (asJson) {
  console.log(
    JSON.stringify(
      {
        scanned: files.length,
        total: findings.length,
        blocking: blocking.length,
        findings,
      },
      null,
      2
    )
  );
} else {
  const layers = [
    ["L1 secrets", SECRET_RULES, findings.filter((f) => f.ruleId.startsWith("secrets/"))],
    ["L2 code", CODE_RULES, findings.filter((f) => f.ruleId.startsWith("code/"))],
    ["L4 infra", INFRA_RULES, findings.filter((f) => f.ruleId.startsWith("infra/"))],
  ];
  console.log(`[security-scan] 扫描 ${files.length} 个文件`);
  for (const [label, rules, hits] of layers) {
    const active = byLayer(hits, rules);
    console.log(`  ${label.padEnd(12)} 规则 ${String(active).padStart(2)}/${rules.length} 命中 · 问题 ${hits.length}`);
  }

  if (findings.length) {
    console.log("");
    for (const f of findings) {
      const loc = f.line ? `${f.path}:${f.line}` : f.path;
      console.log(`  ${f.severity.toUpperCase().padEnd(8)} ${f.ruleId.padEnd(36)} ${loc}`);
      if (f.snippet) console.log(`           ${f.snippet}`);
    }
  }
}

if (blocking.length) {
  console.error(`\n[security-scan] ✖ ${blocking.length} 个阻塞问题（可在 apps/ci/security/rules.json 精确豁免）`);
  process.exit(1);
}
console.log("\n[security-scan] ✓ 无阻塞漏洞");
