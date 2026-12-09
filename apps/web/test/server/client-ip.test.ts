import { describe, expect, it } from "vitest";
import {
  DEFAULT_TRUSTED_PROXY_HOPS,
  isIpLiteral,
  parseForwardedFor,
  resolveClientIp,
  trustedProxyHops,
} from "../../src/server/client-ip";

function headers(map: Record<string, string>): { get(name: string): string | null } {
  const lower = new Map(Object.entries(map).map(([k, v]) => [k.toLowerCase(), v]));
  return { get: (name) => lower.get(name.toLowerCase()) ?? null };
}

describe("isIpLiteral", () => {
  it("accepts IPv4 and IPv6 literals", () => {
    expect(isIpLiteral("127.0.0.1")).toBe(true);
    expect(isIpLiteral("255.255.255.255")).toBe(true);
    expect(isIpLiteral("::1")).toBe(true);
    expect(isIpLiteral("2001:db8::1")).toBe(true);
    expect(isIpLiteral("::ffff:127.0.0.1")).toBe(true);
  });

  it("rejects hostnames, ports and out-of-range octets", () => {
    expect(isIpLiteral("evil.com")).toBe(false);
    expect(isIpLiteral("127.0.0.1:8080")).toBe(false);
    expect(isIpLiteral("256.0.0.1")).toBe(false);
    expect(isIpLiteral("1.2.3")).toBe(false);
    expect(isIpLiteral("")).toBe(false);
  });
});

describe("parseForwardedFor", () => {
  it("takes the right-most segment written by the trusted proxy", () => {
    // 客户端自造的 1.1.1.1 在最左，nginx 追加的真实对端 203.0.113.7 在最右
    expect(parseForwardedFor("1.1.1.1, 203.0.113.7", 1)).toBe("203.0.113.7");
  });

  it("supports multiple trusted proxy hops", () => {
    expect(parseForwardedFor("1.1.1.1, 10.0.0.5, 203.0.113.7", 2)).toBe("10.0.0.5");
    expect(parseForwardedFor("1.1.1.1, 10.0.0.5, 203.0.113.7", 3)).toBe("1.1.1.1");
  });

  /** 回归用例：直接取最左段会让攻击者用自造 IP 绕过 IP 限流。 */
  it("ignores attacker-controlled left-most values", () => {
    // 攻击者伪造 3 个 IP，真实对端仍是 203.0.113.7
    const header = "10.9.9.1, 10.9.9.2, 10.9.9.3, 203.0.113.7";
    expect(parseForwardedFor(header, 1)).toBe("203.0.113.7");
    expect(parseForwardedFor(header, 1)).not.toBe("10.9.9.1");
  });

  it("rejects when the proxy record is missing", () => {
    // 只有客户端自称的段 → 不可信
    expect(parseForwardedFor("10.9.9.1", 2)).toBeNull();
    expect(parseForwardedFor("", 1)).toBeNull();
    expect(parseForwardedFor(null, 1)).toBeNull();
    expect(parseForwardedFor(undefined, 1)).toBeNull();
  });

  it("rejects non-IP garbage", () => {
    expect(parseForwardedFor("1.1.1.1, evil.com", 1)).toBeNull();
    expect(parseForwardedFor("1.1.1.1, 203.0.113.7:443", 1)).toBeNull();
  });

  it("disables parsing when hops < 1", () => {
    expect(parseForwardedFor("1.1.1.1, 203.0.113.7", 0)).toBeNull();
    expect(parseForwardedFor("1.1.1.1, 203.0.113.7", -1)).toBeNull();
  });
});

describe("trustedProxyHops", () => {
  it("defaults to one trusted proxy", () => {
    expect(DEFAULT_TRUSTED_PROXY_HOPS).toBe(1);
    expect(trustedProxyHops(undefined)).toBe(1);
    expect(trustedProxyHops("")).toBe(1);
    expect(trustedProxyHops("   ")).toBe(1);
  });

  it("parses explicit values", () => {
    expect(trustedProxyHops("0")).toBe(0);
    expect(trustedProxyHops("2")).toBe(2);
  });

  it("falls back to the default for invalid input instead of disabling the limit", () => {
    expect(trustedProxyHops("abc")).toBe(1);
    expect(trustedProxyHops("-3")).toBe(1);
    expect(trustedProxyHops("1.5")).toBe(1);
  });

  it("caps absurd hop counts", () => {
    expect(trustedProxyHops("100")).toBe(10);
  });
});

describe("resolveClientIp", () => {
  it("prefers the trusted X-Forwarded-For segment", () => {
    const h = headers({ "x-forwarded-for": "10.9.9.9, 203.0.113.7", "x-real-ip": "198.51.100.2" });
    expect(resolveClientIp(h, 1)).toBe("203.0.113.7");
  });

  it("falls back to X-Real-IP", () => {
    expect(resolveClientIp(headers({ "x-real-ip": "198.51.100.2" }), 1)).toBe("198.51.100.2");
  });

  it("rejects a non-IP X-Real-IP", () => {
    expect(resolveClientIp(headers({ "x-real-ip": "evil.com" }), 1)).toBeNull();
  });

  it("returns null when no proxy is trusted", () => {
    const h = headers({ "x-forwarded-for": "203.0.113.7", "x-real-ip": "198.51.100.2" });
    expect(resolveClientIp(h, 0)).toBeNull();
  });
});
