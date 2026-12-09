// Root entry for the complexity/size gate. ESLint 9 resolves flat-config
// patterns relative to the config file, so this wrapper keeps the config at the
// repo root while reusing the shared rule set in apps/ci/configs.
export { default } from "./apps/ci/configs/eslint.gates.mjs";
