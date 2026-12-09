import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "node",
    // 测试统一放在包根的 `test/` 目录，与 `src/` 分离（见 AGENT.md 第 10 条）。
    include: ["test/**/*.test.ts", "test/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      // 写本包 coverage/，由 apps/ci/scripts/merge-coverage.mjs 在根层合并。
      // 不要指向 ../../coverage：多包并行会互相覆盖，导致汇总只剩一个包。
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/**/*.spec.ts", "src/components/**", "src/types/**"],
    },
  },
});
