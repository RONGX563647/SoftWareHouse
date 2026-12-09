import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/dist/**",
      "**/coverage/**",
      "**/generated/**",
      "apps/ci/**",
      "文档/**",
    ],
  },
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  // 可维护性指标。与 lint 共用同一次 ESLint 解析，不再单独跑一遍门禁；
  // 阈值与 apps/ci/gates.config.json 的 complexity 段保持一致。
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      complexity: ["error", { max: 12 }],
      "max-depth": ["error", { max: 4 }],
      "max-params": ["error", { max: 5 }],
      "max-statements": ["error", { max: 30 }],
      "max-lines-per-function": ["error", { max: 120, skipBlankLines: true, skipComments: true }],
      "max-lines": ["error", { max: 500, skipBlankLines: true, skipComments: true }],
    },
  },
);
