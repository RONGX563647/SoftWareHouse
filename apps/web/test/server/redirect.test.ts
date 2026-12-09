import { describe, expect, it } from "vitest";
import { DEFAULT_REDIRECT, sanitizeReturnTo } from "../../src/server/redirect";

describe("sanitizeReturnTo", () => {
  it("keeps same-origin relative paths", () => {
    expect(sanitizeReturnTo("/projects")).toBe("/projects");
    expect(sanitizeReturnTo("/requirements/REQ-1?tab=detail#top")).toBe(
      "/requirements/REQ-1?tab=detail#top",
    );
  });

  it("falls back to the dashboard for empty input", () => {
    expect(sanitizeReturnTo(undefined)).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo(null)).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("   ")).toBe(DEFAULT_REDIRECT);
  });

  it("rejects absolute and protocol-relative URLs", () => {
    expect(sanitizeReturnTo("https://evil.com")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("http://evil.com/steal")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("//evil.com")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/\\evil.com")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/path\\to")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("javascript:alert(1)")).toBe(DEFAULT_REDIRECT);
  });

  it("rejects header-injection style payloads", () => {
    expect(sanitizeReturnTo("/dashboard\r\nSet-Cookie: a=b")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/dashboard\n")).toBe(DEFAULT_REDIRECT);
  });

  it("never returns to the login page or auth api", () => {
    expect(sanitizeReturnTo("/login")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/login?returnTo=/projects")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/api/auth/callback")).toBe(DEFAULT_REDIRECT);
  });

  it("trims surrounding whitespace", () => {
    expect(sanitizeReturnTo("  /todos  ")).toBe("/todos");
  });

  /**
   * 回归用例：URL 规范化会把点段去掉，`/..//evil.com` 会变成协议相对的 `//evil.com`。
   * 只校验原始输入会漏掉这类绕过。
   */
  it("rejects dot-segment normalization that yields a protocol-relative path", () => {
    expect(sanitizeReturnTo("/..//evil.com")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/a/..//evil.com")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/a/b/../..//evil.com")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/%2e%2e//evil.com")).toBe(DEFAULT_REDIRECT);
    expect(sanitizeReturnTo("/.//evil.com")).toBe(DEFAULT_REDIRECT);
  });

  it("never returns a value starting with a double slash", () => {
    const payloads = [
      "/..//evil.com",
      "/a/..//evil.com",
      "/%2e%2e//evil.com",
      "/..//evil.com/path",
      "/x/../..//evil.com",
    ];
    for (const payload of payloads) {
      expect(sanitizeReturnTo(payload).startsWith("//")).toBe(false);
    }
  });

  it("keeps dot segments that stay inside the site", () => {
    expect(sanitizeReturnTo("/projects/../todos")).toBe("/todos");
  });
});
