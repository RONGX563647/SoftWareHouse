#!/usr/bin/env node
/**
 * Next.js 16 proxy boundary gate.
 *
 * Catches silent failures that TypeScript cannot:
 *  - proxy.ts and middleware.ts must never coexist in the same app.
 *  - when next.config declares pageExtensions, the proxy entry must be
 *    proxy.page.ts (or the configured page extension), not proxy.ts.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const appsDir = path.join(root, "apps");
const errors = [];
const warnings = [];

const PROXY = ["proxy.ts", "proxy.tsx", "proxy.js", "proxy.jsx"];
const MIDDLEWARE = ["middleware.ts", "middleware.tsx", "middleware.js", "middleware.jsx"];
const PROXY_PAGE = ["proxy.page.ts", "proxy.page.tsx", "proxy.page.js", "proxy.page.jsx"];

function present(dir, names) {
  return names.filter((name) => existsSync(path.join(dir, name)));
}

function readNextConfig(appDir) {
  const names = ["next.config.ts", "next.config.mjs", "next.config.js", "next.config.cjs"];
  for (const name of names) {
    const file = path.join(appDir, name);
    if (existsSync(file)) return { file, content: readFileSync(file, "utf8") };
  }
  return null;
}

if (!existsSync(appsDir)) {
  console.log("[proxy-gate] skip: apps/ not found");
  process.exit(0);
}

const apps = readdirSync(appsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== "ci")
  .map((entry) => entry.name);

for (const app of apps) {
  const appDir = path.join(appsDir, app);
  for (const dir of [appDir, path.join(appDir, "src")]) {
    if (!existsSync(dir)) continue;
    const proxy = present(dir, PROXY);
    const middleware = present(dir, MIDDLEWARE);
    const proxyPage = present(dir, PROXY_PAGE);

    if (proxy.length && middleware.length) {
      errors.push(
        `${path.relative(root, dir)}: proxy.ts and middleware.ts coexist (${proxy[0]} vs ${middleware[0]})`
      );
    }
    if (!proxy.length && middleware.length) {
      warnings.push(
        `${path.relative(root, dir)}: middleware.ts found. Next.js 16 uses proxy.ts; migrate before upgrading.`
      );
    }

    const config = readNextConfig(appDir);
    const usesPageExtensions = !!(config && /pageExtensions\s*:/.test(config.content));
    if (usesPageExtensions && proxy.length && !proxyPage.length) {
      errors.push(
        `${path.relative(root, dir)}: pageExtensions is configured, so the proxy entry must be ` +
          `proxy.page.ts/tsx (found ${proxy[0]}).`
      );
    }
  }
}

for (const warning of warnings) console.warn(`[proxy-gate] ⚠ ${warning}`);

if (errors.length) {
  for (const error of errors) console.error(`[proxy-gate] ✖ ${error}`);
  console.error(`\n[proxy-gate] ${errors.length} boundary violation(s).`);
  process.exit(1);
}

console.log("[proxy-gate] ✓ no proxy / middleware coexistence issues");
