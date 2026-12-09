#!/usr/bin/env node
/**
 * GitHub Actions 供应链门禁。
 *
 * 浮动 tag（`actions/checkout@v4`）指向的内容可以被上游随时改写；
 * 与此相对，40 位 commit SHA 是不可变的。本门禁要求：
 *
 *   - 第三方 action 必须写成 `owner/repo@<40 位 sha>`，行尾注释版本号；
 *   - 本地 composite action（`./apps/ci/actions/...`）放行；
 *   - `docker://` 引用的镜像必须有 tag 或 digest（禁止隐式 latest）。
 *
 * 为什么不用第三方 action 来做这件事：这段检查必须在所有 PR 上无条件执行，
 * 不能依赖被审计对象本身。
 *
 * 用法：
 *   node apps/ci/scripts/check-action-pins.mjs
 *   node apps/ci/scripts/check-action-pins.mjs --json
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const asJson = process.argv.includes("--json");

const SHA_RE = /^[0-9a-f]{40}$/;
const localPathRe = /^\.\//;
const dockerRe = /^docker:\/\//;

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.ya?ml$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

function workflowFiles() {
  const flows = walk(path.join(root, ".github/workflows"));
  const actions = walk(path.join(root, "apps/ci/actions")).filter((f) =>
    /action\.ya?ml$/.test(f)
  );
  return [...flows, ...actions];
}

const findings = [];

for (const file of workflowFiles()) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    // 允许行尾注释（`... # v4`）；只取 `uses:` 后的第一个 token。
    const match = line.match(/^\s*(?:-\s+)?uses:\s*(\S+)/);
    if (!match) return;
    const ref = match[1].replace(/^["']|["']$/g, "");

    if (localPathRe.test(ref)) return; // 仓库内 composite action
    if (dockerRe.test(ref)) {
      const image = ref.slice("docker://".length);
      const hasDigest = image.includes("@sha256:");
      const hasTag = /:[\w.-]+$/.test(image);
      if (!hasDigest && !hasTag) {
        findings.push({
          path: rel,
          line: i + 1,
          ref,
          reason: "docker:// 镜像未指定 tag 或 digest",
        });
      }
      return;
    }

    const at = ref.lastIndexOf("@");
    const sha = at > -1 ? ref.slice(at + 1) : "";
    if (!SHA_RE.test(sha)) {
      findings.push({
        path: rel,
        line: i + 1,
        ref,
        reason: "action 未用 40 位 commit SHA 固定",
      });
      return;
    }
    // 有 SHA 但没写版本注释：不影响安全，但升级时无法判断版本。
    const rest = line.slice(line.indexOf(ref) + ref.length);
    if (!/#\s*\S+/.test(rest)) {
      findings.push({
        path: rel,
        line: i + 1,
        ref,
        reason: "缺少版本注释（建议写 # vX.Y.Z）",
        severity: "warn",
      });
    }
  });
}

const errors = findings.filter((f) => f.severity !== "warn");
const warnings = findings.filter((f) => f.severity === "warn");

if (asJson) {
  console.log(JSON.stringify({ files: workflowFiles().length, findings }, null, 2));
} else {
  console.log(
    `[action-pins] 检查 ${workflowFiles().length} 个 workflow / action 文件`
  );
  for (const f of findings) {
    const level = f.severity === "warn" ? "WARN" : "FAIL";
    console.log(`  ${level} ${f.path}:${f.line} ${f.ref}`);
    console.log(`       ${f.reason}`);
  }
  if (warnings.length) {
    console.log(`[action-pins] ⚠ ${warnings.length} 条缺少版本注释（不阻塞）`);
  }
}

if (errors.length) {
  console.error(`\n[action-pins] ✖ ${errors.length} 个 action 未固定到 commit SHA`);
  process.exit(1);
}
console.log("[action-pins] ✓ 所有 action 已固定到不可变引用");
