export const DEFAULT_REDIRECT = "/dashboard";

/** 这些前缀不允许成为 returnTo，避免登录成功后回到登录态页面或认证接口。 */
const BLOCKED_PREFIXES = ["/login", "/api/auth"];

/**
 * 逐条黑名单校验，命中任意一条即视为非法：
 * 协议/域名、协议相对（`//`）、反斜杠绕过、控制字符、非站内路径。
 */
const FORBIDDEN_PATTERNS: readonly RegExp[] = [
  /^[a-zA-Z][a-zA-Z0-9+.-]*:/, // scheme: https:// javascript: 等
  /^\/\//, // protocol-relative
  /\\/, // 反斜杠会被浏览器规范化为 /
  /[\r\n\t\u0000]/, // 响应头注入 / 控制字符
];

function isForbidden(candidate: string): boolean {
  return FORBIDDEN_PATTERNS.some((pattern) => pattern.test(candidate));
}

function isBlockedPath(pathname: string): boolean {
  return BLOCKED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * 只接受同源相对路径的 `returnTo`，拒绝协议、域名、协议相对（`//`）与反斜杠绕过，
 * 防止开放重定向（需求文档 §6.2）。
 */
export function sanitizeReturnTo(value: string | null | undefined): string {
  if (!value) return DEFAULT_REDIRECT;

  const candidate = value.trim();
  if (!candidate.startsWith("/")) return DEFAULT_REDIRECT;
  if (isForbidden(candidate)) return DEFAULT_REDIRECT;

  try {
    const url = new URL(candidate, "http://internal.local");
    if (url.origin !== "http://internal.local") return DEFAULT_REDIRECT;
    if (isBlockedPath(url.pathname)) return DEFAULT_REDIRECT;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_REDIRECT;
  }
}
