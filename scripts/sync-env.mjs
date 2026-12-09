import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, ".env");

if (!existsSync(source)) {
  console.error("[env] .env not found; copy .env.example to .env first");
  process.exit(1);
}

for (const target of ["apps/web/.env.local", "apps/worker/.env"]) {
  copyFileSync(source, path.join(root, target));
  console.log(`[env] synced ${target}`);
}
