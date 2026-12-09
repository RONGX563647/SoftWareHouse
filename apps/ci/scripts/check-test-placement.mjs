#!/usr/bin/env node
/**
 * 测试目录门禁。
 *
 * 约定：测试文件放在各包根的 test/ 目录，不放在 src 里。
 *
 * 为什么要有这条：
 *   1. src 是发布产物。测试留在里面会跟着 tsc 一起被编译、被 bundler
 *      扫到，增大产物体积与构建时间。
 *   2. 覆盖率只统计 src 下的源码。一旦漏掉 exclude，测试文件本身会被当成
 *      "未覆盖的源码"计入分母，把覆盖率算低或算高，两个方向都错。
 *   3. 目录结构镜像 src，找测试不用在源码树里翻。
 *
 * 这个脚本只检查"位置"，不检查测试质量——那由 gates/test 与
 * gates/coverage 负责。
 *
 * 用法：
 *   node apps/ci/scripts/check-test-placement.mjs
 *   node apps/ci/scripts/check-test-placement.mjs --json
 */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const asJson = process.argv.includes("--json");

const WORKSPACES = ["apps", "packages"];
const TEST_RE = /\.(?:test|spec)\.(?:ts|tsx|js|jsx|mts|cts)$/;
const SKIP_DIRS = new Set(["node_modules", ".next", "dist", "coverage", ".turbo", "generated"]);

/** 递归收集工作区内的所有测试文件。 */
function collectTests(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTests(full, acc);
    else if (TEST_RE.test(entry.name)) acc.push(full);
  }
  return acc;
}

const findings = [];

for (const workspace of WORKSPACES) {
  const base = path.join(root, workspace);
  if (!existsSync(base)) continue;

  for (const pkg of readdirSync(base, { withFileTypes: true })) {
    if (!pkg.isDirectory() || SKIP_DIRS.has(pkg.name)) continue;
    const pkgDir = path.join(base, pkg.name);
    const testDir = path.join(pkgDir, "test");

    for (const file of collectTests(pkgDir)) {
      if (file.startsWith(testDir + path.sep)) continue;

      const rel = path.relative(root, file).split(path.sep).join("/");
      // 给出可直接执行的搬迁建议：镜像 src 的相对路径。
      const fromSrc = path.relative(path.join(pkgDir, "src"), file).split(path.sep).join("/");
      const mirrored = fromSrc.startsWith("..") ? path.basename(file) : fromSrc;
      findings.push({
        file: rel,
        suggestion: `${workspace}/${pkg.name}/test/${mirrored}`,
      });
    }
  }
}

if (asJson) {
  console.log(JSON.stringify({ findings, ok: findings.length === 0 }, null, 2));
} else if (findings.length === 0) {
  console.log("[test-placement] ✓ 所有测试文件都在各包的 test/ 目录下");
} else {
  console.error(`[test-placement] ✖ 发现 ${findings.length} 个测试文件不在 test/ 目录：`);
  for (const f of findings) {
    console.error(`  ${f.file}`);
    console.error(`    → 请移到 ${f.suggestion}`);
  }
  console.error("");
  console.error("约定见 AGENT.md「测试与目录」一节。");
}

process.exit(findings.length === 0 ? 0 : 1);
