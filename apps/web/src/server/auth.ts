import { db } from "@softfactory/db";
import type { OrgRole } from "@softfactory/core";
import type { ActorType } from "@softfactory/db";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { AUDIT_ACTIONS, recordAudit } from "./audit";
import { authConfig } from "./auth.config";
import { resolveClientIp, trustedProxyHops } from "./client-ip";
import { clearLoginFailures, isLoginLocked, recordLoginAttempt } from "./login-throttle";
import { verifyPasswordConstantTime } from "./password";

export { SESSION_MAX_AGE_SECONDS } from "./auth.config";

/** 客户端可识别的登录失败码，写入 URL 的 `code` 参数，不得包含账号是否存在等敏感信息。 */
export const LOGIN_ERROR_CODES = {
  credentials: "credentials",
  throttled: "throttled",
  disabled: "account_disabled",
} as const;

type LoginErrorCode = (typeof LOGIN_ERROR_CODES)[keyof typeof LOGIN_ERROR_CODES];

/**
 * `new CredentialsSignin(message)` 只会设置 message，`code` 默认是 "credentials"。
 * 这里显式覆写 code，使其随重定向 URL 传给登录页，同时不泄露账号是否存在。
 */
function loginError(code: LoginErrorCode): never {
  const error = new CredentialsSignin();
  error.code = code;
  throw error;
}

interface RequestContext {
  ip: string | null;
  userAgent: string | null;
}

function clientIp(request?: Request): string | null {
  if (!request) return null;
  return resolveClientIp(request.headers, trustedProxyHops(process.env.TRUSTED_PROXY_HOPS));
}

function requestContext(request?: Request): RequestContext {
  return { ip: clientIp(request), userAgent: request?.headers.get("user-agent") ?? null };
}

function isEmailLike(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function readCredentials(credentials: Record<string, unknown> | undefined): {
  username: string;
  password: string;
} {
  const rawUsername = typeof credentials?.username === "string" ? credentials.username : "";
  const password = typeof credentials?.password === "string" ? credentials.password : "";
  return { username: rawUsername.trim().toLowerCase(), password };
}

async function auditAuth(
  action: string,
  context: RequestContext,
  extra: { tenantId?: string | null; actorId?: string | null; username: string; reason?: string },
): Promise<void> {
  await recordAudit({
    tenantId: extra.tenantId ?? null,
    actorId: extra.actorId ?? null,
    actorType: (extra.actorId ? "USER" : "SYSTEM") as ActorType,
    action,
    resourceType: "auth",
    resourceId: extra.actorId ?? extra.username,
    ip: context.ip,
    userAgent: context.userAgent,
    after: extra.reason ? { reason: extra.reason } : undefined,
  });
}

async function rejectLogin(
  username: string,
  context: RequestContext,
  reason: "credentials" | "disabled",
  user?: { id: string; tenantId: string | null } | null,
): Promise<never> {
  await Promise.all([
    recordLoginAttempt({ identifier: username, ip: context.ip, success: false, reason }),
    auditAuth(AUDIT_ACTIONS.loginFailure, context, {
      tenantId: user?.tenantId ?? null,
      actorId: user?.id ?? null,
      username,
      reason,
    }),
  ]);
  loginError(reason === "disabled" ? LOGIN_ERROR_CODES.disabled : LOGIN_ERROR_CODES.credentials);
}

/** 命中限流：写审计后以 throttled 拒绝，避免继续消耗 scrypt 算力。 */
async function rejectThrottled(
  username: string,
  context: RequestContext,
  retryAfterSeconds: number,
): Promise<never> {
  await recordAudit({
    action: AUDIT_ACTIONS.loginLocked,
    resourceType: "auth",
    resourceId: username,
    ip: context.ip,
    userAgent: context.userAgent,
    after: { retryAfterSeconds },
  });
  loginError(LOGIN_ERROR_CODES.throttled);
}

function resolveOrgRole(role: string | undefined): OrgRole {
  return (role ? role.toLowerCase() : "member") as OrgRole;
}

async function loadOrgRole(tenantId: string | null, userId: string): Promise<OrgRole> {
  if (!tenantId) return "member";
  const membership = await db.orgMember.findUnique({
    where: { orgId_userId: { orgId: tenantId, userId } },
    select: { role: true },
  });
  return resolveOrgRole(membership?.role);
}

async function finishLogin(
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
    tenantId: string | null;
    department: string | null;
    tokenVersion: number;
  },
  username: string,
  context: RequestContext,
): Promise<{
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  tenantId: string | null;
  department: string | null;
  orgRole: OrgRole;
  tokenVersion: number;
}> {
  const orgRole = await loadOrgRole(user.tenantId, user.id);

  await Promise.all([
    db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }),
    clearLoginFailures(username),
    recordLoginAttempt({ identifier: username, ip: context.ip, success: true, reason: null }),
    auditAuth(AUDIT_ACTIONS.loginSuccess, context, {
      tenantId: user.tenantId,
      actorId: user.id,
      username,
    }),
  ]);

  return { ...user, orgRole };
}

function assertCredentialShape(username: string, password: string): void {
  if (!username || !password || username.length > 254 || password.length > 128) {
    loginError(LOGIN_ERROR_CODES.credentials);
  }
}

/** 只支持邮箱登录；非邮箱不查库，避免无谓查询与账号枚举。 */
async function findUser(username: string) {
  if (!isEmailLike(username)) return null;
  return db.user.findUnique({ where: { email: username } });
}

async function passwordMatches(
  user: { passwordHash: string | null } | null,
  password: string,
): Promise<boolean> {
  // 账号不存在时也要跑一次 scrypt，否则耗时差异会泄露账号是否存在
  return verifyPasswordConstantTime(password, user?.passwordHash);
}

async function assertNotThrottled(username: string, context: RequestContext): Promise<void> {
  const throttle = await isLoginLocked(username, context.ip);
  if (throttle.locked) {
    await rejectThrottled(username, context, throttle.retryAfterSeconds);
  }
}

async function authorizeLogin(credentials: Record<string, unknown> | undefined, request?: Request) {
  const { username, password } = readCredentials(credentials);
  const context = requestContext(request);

  assertCredentialShape(username, password);
  await assertNotThrottled(username, context);

  const user = await findUser(username);
  if (!(await passwordMatches(user, password))) {
    return rejectLogin(username, context, "credentials");
  }
  if (!user) return rejectLogin(username, context, "credentials");

  // 仅当密码正确时才暴露"账号不可用"，避免通过错误码枚举账号。
  if (user.status !== "active" || user.deletedAt) {
    return rejectLogin(username, context, "disabled", user);
  }

  return finishLogin(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      tenantId: user.tenantId,
      department: user.department,
      tokenVersion: user.tokenVersion,
    },
    username,
    context,
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: "credentials",
      name: "账号密码",
      credentials: {
        username: { label: "账号 / 邮箱", type: "text" },
        password: { label: "密码", type: "password" },
      },
      authorize: authorizeLogin,
    }),
  ],
});
