import type { PrismaClient } from "@prisma/client";
import { db } from "./client";

/**
 * 登录尝试记录的保留策略。
 *
 * 限流只关心 15 分钟窗口（见 apps/web/src/server/login-throttle.ts），
 * 但审计追溯与误封排查需要更长的历史，因此保留 7 天再清理。
 */
export const LOGIN_ATTEMPT_RETENTION_DAYS = 7;

/** 单批删除上限，避免一个巨大的 deleteMany 长时间持锁。 */
export const LOGIN_ATTEMPT_PRUNE_BATCH = 5000;

/** `pruneLoginAttempts` 需要的最小 Prisma 能力，便于在测试中注入假实现。 */
export interface LoginAttemptPruner {
  loginAttempt: {
    findMany(args: {
      where: { createdAt: { lt: Date } };
      select: { id: true };
      take: number;
      orderBy: { createdAt: "asc" };
    }): Promise<Array<{ id: string }>>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<{ count: number }>;
  };
}

export interface PruneLoginAttemptsOptions {
  retentionDays?: number;
  batchSize?: number;
  now?: Date;
  /** 仅用于测试；生产走默认的 `db`。 */
  client?: LoginAttemptPruner;
}

/**
 * 清理保留期外的登录尝试记录，返回删除行数。
 *
 * 为什么必须有人调度：`login_attempt` 每次登录尝试都会插入一行，
 * 而 `isLoginLocked()` 只按 `createdAt >= now - 15min` 统计，
 * 过期行对限流毫无作用却会持续膨胀，还会拖慢
 * `@@index([identifier, createdAt])` 与 `@@index([ip, createdAt])`。
 *
 * 落库位置在 `packages/db` 而不是 web，因为 Web 与 Worker 之间禁止互相引用
 * （apps/ci/configs/dependency-cruiser.cjs），而两边都要用它：
 * Web 用于手动补跑（`pnpm db:prune`），Worker 用于每日定时任务。
 */
export async function pruneLoginAttempts(
  options: PruneLoginAttemptsOptions = {},
): Promise<number> {
  const retentionDays = options.retentionDays ?? LOGIN_ATTEMPT_RETENTION_DAYS;
  const batchSize = Math.max(1, Math.floor(options.batchSize ?? LOGIN_ATTEMPT_PRUNE_BATCH));
  const now = options.now ?? new Date();
  const cutoff = new Date(now.getTime() - retentionDays * 24 * 60 * 60 * 1000);
  const client: LoginAttemptPruner = options.client ?? (db as unknown as LoginAttemptPruner);

  let total = 0;
  for (;;) {
    // Postgres 的 DELETE 不支持 LIMIT，用 findMany 取一批主键再按主键删除，
    // 才能稳定地按批推进而不会一次锁定整张表。
    const batch = await client.loginAttempt.findMany({
      where: { createdAt: { lt: cutoff } },
      select: { id: true },
      take: batchSize,
      orderBy: { createdAt: "asc" },
    });
    if (batch.length === 0) break;

    const result = await client.loginAttempt.deleteMany({
      where: { id: { in: batch.map((row) => row.id) } },
    });
    total += result.count;

    // 本批未取满说明已经没有更多过期记录
    if (batch.length < batchSize) break;
  }

  return total;
}
