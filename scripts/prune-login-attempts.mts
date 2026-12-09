import { LOGIN_ATTEMPT_RETENTION_DAYS, pruneLoginAttempts } from "@softfactory/db";

/**
 * 手动清理过期的登录尝试记录。
 *
 *   pnpm db:prune
 *
 * 生产环境由 Worker 的每日定时任务负责（apps/worker/src/jobs/prune-login-attempts.ts），
 * 这个脚本用于本地验证，或定时任务故障时手动补跑。
 */
async function main(): Promise<void> {
  const startedAt = Date.now();
  const deleted = await pruneLoginAttempts();
  const elapsed = Date.now() - startedAt;

  console.log(
    `[prune-login-attempts] 删除 ${deleted} 行（保留期 ${LOGIN_ATTEMPT_RETENTION_DAYS} 天），耗时 ${elapsed}ms`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error("[prune-login-attempts] 失败", error);
    process.exit(1);
  });
