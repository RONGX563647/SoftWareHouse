/**
 * Complexity gate (ESLint flat config).
 *
 * Run via:
 *   pnpm --filter @softfactory/ci exec eslint ../../apps ../../packages \
 *     --config ./configs/eslint.gates.mjs --max-warnings 0
 *
 * Keep this config focused on maintainability metrics. Product/React/Next
 * rules should live in the root ESLint config so lint --affected stays fast.
 */
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/apps/ci/**",
      "**/.next/**",
      "**/dist/**",
      "**/coverage/**",
      "**/generated/**",
      "**/*.d.ts",
      "**/*.test.ts",
      "**/*.test.tsx",
      "**/*.spec.ts",
      "**/*.spec.tsx",
      "**/test/**",
      "**/tests/**",
      "**/__tests__/**",
    ],
  },
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      // Keep functions small enough to review and test.
      complexity: ["error", { max: 12 }],
      "max-depth": ["error", { max: 4 }],
      "max-params": ["error", { max: 5 }],
      "max-statements": ["error", { max: 30 }],
      "max-lines-per-function": [
        "error",
        { max: 120, skipBlankLines: true, skipComments: true },
      ],
      "max-lines": [
        "error",
        { max: 500, skipBlankLines: true, skipComments: true },
      ],
    },
  }
);
