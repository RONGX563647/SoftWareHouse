/**
 * Architecture boundary gate.
 *
 * Run from the repo root (or via apps/ci/scripts/check-architecture.mjs):
 *   depcruise apps packages --config apps/ci/configs/dependency-cruiser.cjs --output-type err
 *
 * Rules intentionally match path segments with (^|/) so they work whether
 * dependency-cruiser reports repo-relative or cwd-relative paths.
 */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Circular dependencies break build order, caching and reasoning.",
      from: {},
      to: { circular: true },
    },
    {
      name: "core-must-not-depend-on-next-react",
      severity: "error",
      comment: "packages/core must stay framework-agnostic; Web is only an adapter.",
      from: { path: "(^|/)packages/core/" },
      to: { path: "(^|/)(next|react|react-dom)(/|$)" },
    },
    {
      name: "packages-must-not-import-apps",
      severity: "error",
      comment: "Dependency direction is apps -> packages, never packages -> apps.",
      from: { path: "(^|/)packages/" },
      to: { path: "(^|/)apps/" },
    },
    {
      name: "web-must-not-import-worker",
      severity: "error",
      comment: "Web and Worker are separate deployables; share through packages.",
      from: { path: "(^|/)apps/web/" },
      to: { path: "(^|/)apps/worker/" },
    },
    {
      name: "worker-must-not-import-web",
      severity: "error",
      comment: "Web and Worker are separate deployables; share through packages.",
      from: { path: "(^|/)apps/worker/" },
      to: { path: "(^|/)apps/web/" },
    },
    {
      name: "db-must-not-import-core",
      severity: "error",
      comment: "The allowed direction is core -> db. db must not depend on core.",
      from: { path: "(^|/)packages/db/" },
      to: { path: "(^|/)packages/core/" },
    },
    {
      name: "ai-must-not-import-apps",
      severity: "error",
      comment: "packages/ai is reusable infrastructure; it must not reach into Web.",
      from: { path: "(^|/)packages/ai/" },
      to: { path: "(^|/)apps/" },
    },
    {
      name: "apps-must-not-deep-import-packages",
      severity: "error",
      comment:
        "Import through package public entrypoints (src/index.ts), not packages/*/src/* internals.",
      from: { path: "(^|/)apps/" },
      to: {
        path: "(^|/)packages/[^/]+/src/",
        pathNot: "(^|/)packages/[^/]+/src/index\\.ts$",
      },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "(\\.next/|/dist/|/coverage/|/generated/)" },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
    },
    reporterOptions: {
      dot: { collapsePattern: "node_modules/[^/]+" },
      archi: { collapsePattern: "^(packages|apps)/[^/]+" },
    },
  },
};
