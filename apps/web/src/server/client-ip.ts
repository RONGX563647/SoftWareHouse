/**
 * 客户端 IP 解析。
 *
 * 反向代理（nginx）用 `$proxy_add_x_forwarded_for` 追加真实对端地址，
 * 因此 `X-Forwarded-For` 形如 `<客户端自称>, <真实客户端 IP>`：
 * **只有最右侧由可信代理写入的段才可信**，左侧全部是客户端可伪造的输入。
 *
 * 直接取最左侧会让攻击者用自造 IP 绕过基于 IP 的限流（密码喷洒）。
 */

/** 默认只有一层可信代理（infra/nginx）。0 表示完全不信任转发头。 */
export const DEFAULT_TRUSTED_PROXY_HOPS = 1;

/** 上限防止误配置（例如写成 100）导致取到不存在的段。 */
const MAX_TRUSTED_PROXY_HOPS = 10;

function isIpv4(value: string): boolean {
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const numeric = Number(part);
    return numeric >= 0 && numeric <= 255;
  });
}

function isIpv6(value: string): boolean {
  // 允许 IPv4-mapped 形式（::ffff:127.0.0.1）与常规 v6 压缩写法
  return /^[0-9a-fA-F:]*:[0-9a-fA-F:.]*$/.test(value) && value.includes(":");
}

/** 只接受 IP 字面量，挡住 `evil.com`、`1.2.3.4:80` 之类的垃圾值。 */
export function isIpLiteral(value: string): boolean {
  return isIpv4(value) || isIpv6(value);
}

/**
 * 从 `X-Forwarded-For` 中取出真实客户端 IP。
 *
 * @param header 原始请求头（可能缺失或为空）
 * @param hops 可信代理层数；取倒数第 `hops` 段
 */
export function parseForwardedFor(header: string | null | undefined, hops: number): string | null {
  if (!header) return null;
  if (!Number.isInteger(hops) || hops < 1) return null;

  const parts = header
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  // 段数不足说明客户端砍掉了代理写入的记录，按不可信处理
  if (parts.length < hops) return null;

  const candidate = parts[parts.length - hops];
  if (!candidate || !isIpLiteral(candidate)) return null;
  return candidate;
}

/** 读取可信代理层数配置；非法值回落到默认值，避免静默关闭限流。 */
export function trustedProxyHops(raw: string | undefined): number {
  const trimmed = raw?.trim();
  if (!trimmed) return DEFAULT_TRUSTED_PROXY_HOPS;

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isInteger(parsed) || parsed < 0) return DEFAULT_TRUSTED_PROXY_HOPS;
  return Math.min(parsed, MAX_TRUSTED_PROXY_HOPS);
}

/**
 * 解析请求的客户端 IP。
 *
 * 注意：`hops === 0` 时无法取得可信对端地址（Auth.js 不暴露 socket），
 * 返回 `null` 即放弃基于 IP 的限流；此时仍由基于账号的限流兜底。
 */
export function resolveClientIp(
  headers: { get(name: string): string | null },
  hops: number,
): string | null {
  if (hops < 1) return null;

  const fromForwarded = parseForwardedFor(headers.get("x-forwarded-for"), hops);
  if (fromForwarded) return fromForwarded;

  // X-Real-IP 同样是代理写入的单值头，但仍需校验是 IP 字面量
  const realIp = headers.get("x-real-ip")?.trim();
  return realIp && isIpLiteral(realIp) ? realIp : null;
}
