#!/usr/bin/env node
/**
 * Route bundle budget gate.
 *
 * Compares the current Next.js 16.2+ Turbopack route stats against the
 * main-branch baseline. Fails when a route's first-load JS grows more than
 * 10% (configurable).
 *
 * If the app is not built yet, or no baseline exists, the gate skips instead
 * of blocking the first adoption. Replace with the official route-bundle-size
 * tool if your Next minor exposes a different stats shape.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const config = JSON.parse(readFileSync(path.join(root, "apps/ci/gates.config.json"), "utf8"));

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

const currentPath = path.resolve(root, arg("current", config.bundle.statsPath));
const baselinePath = path.resolve(root, arg("baseline", config.bundle.baselinePath));
const maxGrowth = Number(arg("max-growth", config.bundle.maxRouteGrowthPercent));

function toBytes(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^([\d.]+)\s*(b|kb|mb)?$/i);
  if (!match) return null;
  const n = Number(match[1]);
  const unit = (match[2] || "b").toLowerCase();
  if (!Number.isFinite(n)) return null;
  if (unit === "kb") return n * 1024;
  if (unit === "mb") return n * 1024 * 1024;
  return n;
}

function pickSize(obj) {
  const keys = [
    "gzipSize",
    "gzip",
    "firstLoadUncompressedJsBytes",
    "firstLoadJSBytes",
    "firstLoadJS",
    "size",
    "bytes",
    "totalBytes",
    "total",
  ];
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const n = toBytes(obj[key]);
      if (n != null) return n;
    }
  }
  return null;
}

function addRoute(map, route, size) {
  if (!route || size == null) return;
  const clean = String(route).trim();
  if (!clean) return;
  const prev = map.get(clean);
  if (prev == null || size > prev) map.set(clean, size);
}

function extractRoutes(node, map, depth = 0) {
  if (!node || depth > 8) return;
  if (Array.isArray(node)) {
    for (const item of node) {
      if (item && typeof item === "object") {
        const route = item.route || item.path || item.routePath || item.name;
        const size = pickSize(item);
        if (route && size != null) addRoute(map, route, size);
        else extractRoutes(item, map, depth + 1);
      }
    }
    return;
  }
  if (typeof node !== "object") return;

  const route = node.route || node.path || node.routePath;
  const direct = pickSize(node);
  if (route && direct != null) addRoute(map, route, direct);

  for (const [key, value] of Object.entries(node)) {
    if (key === "routes" || key === "routeStats" || key === "entries") {
      extractRoutes(value, map, depth + 1);
      continue;
    }
    if (typeof value === "number" && key.startsWith("/")) {
      addRoute(map, key, value);
    }
    if (value && typeof value === "object") {
      if (key.startsWith("/")) {
        const size = pickSize(value);
        if (size != null) addRoute(map, key, size);
      }
      extractRoutes(value, map, depth + 1);
    }
  }
}

function readRoutes(file) {
  if (!existsSync(file)) return null;
  const json = JSON.parse(readFileSync(file, "utf8"));
  const map = new Map();
  extractRoutes(json, map);
  return map;
}

if (!existsSync(currentPath)) {
  console.log(`[bundle-gate] skip: route stats not found at ${currentPath}`);
  process.exit(0);
}

const current = readRoutes(currentPath);
const baseline = readRoutes(baselinePath);

if (!current || current.size === 0) {
  console.log("[bundle-gate] skip: no route sizes could be parsed from current stats");
  process.exit(0);
}
if (!baseline || baseline.size === 0) {
  console.warn("[bundle-gate] ⚠ no baseline route stats; growth check skipped");
  process.exit(0);
}

const rows = [];
const failures = [];
for (const [route, bytes] of current) {
  const base = baseline.get(route);
  if (base == null) {
    rows.push({ route, current: bytes, baseline: null, growth: "new" });
    continue;
  }
  const growth = ((bytes - base) / base) * 100;
  rows.push({
    route,
    current: bytes,
    baseline: base,
    growth: `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`,
  });
  if (growth > maxGrowth) {
    failures.push(
      `${route}: ${(base / 1024).toFixed(1)}KB -> ${(bytes / 1024).toFixed(1)}KB ` +
        `(+${growth.toFixed(1)}%, limit ${maxGrowth}%)`
    );
  }
}

console.table(rows);

if (failures.length) {
  for (const failure of failures) console.error(`[bundle-gate] ✖ ${failure}`);
  console.error(`\n[bundle-gate] ${failures.length} route(s) exceeded the ${maxGrowth}% budget.`);
  process.exit(1);
}

console.log(`[bundle-gate] ✓ all routes within the ${maxGrowth}% growth budget`);
