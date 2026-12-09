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
});
