import { defineConfig } from "vitest/config";

/**
 * packages/core 的单元测试与覆盖率配置。
 *
 * 覆盖率写到本包自己的 `coverage/coverage-summary.json`（Vitest 相对 cwd 的
 * 默认位置），由 `apps/ci/scripts/merge-coverage.mjs` 在仓库级合并。
 * 不要在这里把 reportsDirectory 指到仓库根：多个包并行写入会互相覆盖，
 * 只剩最后一个包的结果，gate 会据此报出假回归/假达标。
 */
export default defineConfig({
  test: {
    environment: "node",
    // 测试统一放在包根的 `test/` 目录，与 `src/` 分离（见 AGENT.md 第 10 条）。
    // 目录结构镜像 src：src/permissions/x.ts -> test/permissions/x.test.ts。
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/**/*.ts"],
      // 测试已移出 src，这里保留 exclude 是为了防止有人把测试写回 src 后
      // 被当成“未覆盖的源码”拉低分母。
      exclude: ["src/**/*.test.ts", "src/**/*.spec.ts"],
    },
  },
});
