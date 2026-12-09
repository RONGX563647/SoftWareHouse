export const LOGIN_ERROR_CODES = {
  credentials: "credentials",
  throttled: "throttled",
  disabled: "account_disabled",
} as const;

export type LoginErrorCode = (typeof LOGIN_ERROR_CODES)[keyof typeof LOGIN_ERROR_CODES];

export const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  [LOGIN_ERROR_CODES.credentials]: "账号或密码错误，请重试",
  [LOGIN_ERROR_CODES.throttled]: "登录尝试过于频繁，请稍后再试",
  [LOGIN_ERROR_CODES.disabled]: "账号不可用，请联系管理员",
  network: "登录服务暂不可用，请稍后重试",
  timeout: "登录超时，请重试",
  expired: "登录已过期，请重新登录",
  oauth: "登录已取消或校验失败，请重试",
  accessdenied: "登录已取消或校验失败，请重试",
  configuration: "登录服务暂不可用，请稍后重试",
};

/** 把 Auth.js 的错误标识映射为面向用户的统一文案，不回显堆栈或内部错误码。 */
export function resolveLoginError(code?: string | null): string | null {
  if (!code) return null;
  const normalized = code.trim().toLowerCase();
  return LOGIN_ERROR_MESSAGES[normalized] ?? LOGIN_ERROR_MESSAGES.credentials ?? null;
}

export const LOGIN_TIMEOUT_MS = 15_000;
export const REMEMBERED_ACCOUNT_KEY = "softfactory.login.account";
/** 记住账号的保存时长：30 天（需求文档待确认项 1 的默认值）。 */
export const REMEMBERED_ACCOUNT_TTL_MS = 30 * 24 * 60 * 60 * 1000;
