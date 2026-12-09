import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // 测试统一放在包根的 `test/` 目录，与 `src/` 分离（见 AGENT.md 第 10 条）。
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/**/*.ts"],
    },
  },
});
