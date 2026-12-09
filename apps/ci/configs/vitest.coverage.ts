import type { ViteUserConfig } from "vitest/config";

/**
 * Merge into the root / app Vitest config:
 *
 *   import { coverageGate } from "../../apps/ci/configs/vitest.coverage";
 *   export default defineConfig({ test: { coverage: coverageGate } });
 *
 * The absolute thresholds are the first line of defence. The CI coverage
 * script (apps/ci/scripts/compare-coverage.mjs) additionally enforces
 * packages/core thresholds and the <=2pt drop rule against main.
 */
export const coverageGate: NonNullable<ViteUserConfig["test"]>["coverage"] = {
  provider: "v8",
  reporter: ["text", "json-summary", "lcov"],
  reportsDirectory: "coverage",
  include: ["packages/core/src/**/*.{ts,tsx}", "apps/web/src/**/*.{ts,tsx}"],
  exclude: [
    "**/*.d.ts",
    "**/*.test.{ts,tsx}",
    "**/*.spec.{ts,tsx}",
    "**/test/**",
    "**/tests/**",
    "**/generated/**",
    "**/.next/**",
    "**/dist/**",
  ],
  thresholds: {
    statements: 60,
    branches: 50,
    functions: 60,
    lines: 60,
  },
};
