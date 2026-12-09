import { pruneLoginAttempts } from "@softfactory/db";

/**
 * 每日清理过期的登录尝试记录。
 *
 * 这个任务存在的原因：`login_attempt` 每次登录尝试都插一行，
 * 而限流只统计 15 分钟窗口（apps/web/src/server/login-throttle.ts）。
 * 没有这个任务，表会无限增长，两个 (identifier|ip, createdAt) 索引也会持续膨胀。
 *
 * 逻辑放在 `@softfactory/db` 而不是这里，因为 Web 与 Worker 不得互相引用
 * （apps/ci/configs/dependency-cruiser.cjs: worker-must-not-import-web）。
 */
export const PRUNE_LOGIN_ATTEMPTS_CRON = "0 3 * * *";

export interface PruneResult {
  deleted: number;
}

export async function runPruneLoginAttempts(): Promise<PruneResult> {
  const deleted = await pruneLoginAttempts();
  return { deleted };
}
