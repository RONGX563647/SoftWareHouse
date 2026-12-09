import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

/**
 * 单例 Prisma Client。
 *
 * 单独放在 `client.ts` 而不是 `index.ts`：`index.ts` 会 re-export 依赖 `db`
 * 的模块（如 `login-attempt.ts`），若 `db` 也定义在 `index.ts`，
 * 会形成 index → login-attempt → index 的循环依赖（架构门禁会拦）。
 */
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
