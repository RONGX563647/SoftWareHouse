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
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts"],
    },
  },
});
