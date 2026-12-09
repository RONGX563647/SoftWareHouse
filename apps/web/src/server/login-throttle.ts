import { db } from "@softfactory/db";

/**
 * 登录限流阈值（技术文档 06 §3.4 / §7）。
 * 单账号 5 次；同一 IP 放宽到 20 次，避免办公网 NAT 下互相影响。
 */
export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_MAX_IP_FAILURES = 20;
export const LOGIN_WINDOW_MINUTES = 15;

export interface LoginAttemptInput {
  identifier: string;
  ip?: string | null;
  success: boolean;
  reason?: string | null;
}

export async function recordLoginAttempt(input: LoginAttemptInput): Promise<void> {
  await db.loginAttempt.create({
    data: {
      identifier: input.identifier.slice(0, 254),
      ip: input.ip?.slice(0, 64) ?? null,
      success: input.success,
      reason: input.reason?.slice(0, 64) ?? null,
    },
  });
}

/**
 * 同一账号或同一 IP 在窗口期内的失败次数是否已达上限。
 * 命中上限时直接拒绝，避免继续消耗密码哈希算力。
 */
export async function isLoginLocked(
  identifier: string,
  ip?: string | null,
): Promise<{ locked: boolean; retryAfterSeconds: number }> {
  const since = new Date(Date.now() - LOGIN_WINDOW_MINUTES * 60 * 1000);

  const [byIdentifier, byIp] = await Promise.all([
    db.loginAttempt.count({
      where: { identifier, success: false, createdAt: { gte: since } },
    }),
    ip
      ? db.loginAttempt.count({ where: { ip, success: false, createdAt: { gte: since } } })
      : Promise.resolve(0),
  ]);

  const locked = byIdentifier >= LOGIN_MAX_FAILURES || byIp >= LOGIN_MAX_IP_FAILURES;
  const retryAfterSeconds = locked
    ? Math.max(
        1,
        Math.round((since.getTime() + LOGIN_WINDOW_MINUTES * 60 * 1000 - Date.now()) / 1000),
      )
    : 0;

  return { locked, retryAfterSeconds };
}

/** 清理窗口期外的历史记录，避免表无限增长。 */
export async function pruneLoginAttempts(): Promise<void> {
  const before = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  await db.loginAttempt.deleteMany({ where: { createdAt: { lt: before } } });
}

/** 登录成功后清零该账号的失败计数（IP 计数保留，避免被用来重置其他账号的打点）。 */
export async function clearLoginFailures(identifier: string): Promise<void> {
  await db.loginAttempt.deleteMany({ where: { identifier, success: false } });
}
