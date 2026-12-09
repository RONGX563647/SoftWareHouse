import { describe, expect, it } from "vitest";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from "../../src/server/password";

describe("hashPassword / verifyPassword", () => {
  it("round-trips a correct password", async () => {
    const stored = await hashPassword("Owner12345");
    await expect(verifyPassword("Owner12345", stored)).resolves.toBe(true);
  });

  it("rejects a wrong password", async () => {
    const stored = await hashPassword("Owner12345");
    await expect(verifyPassword("Owner12346", stored)).resolves.toBe(false);
  });

  it("produces a different salt on every call", async () => {
    const [a, b] = await Promise.all([hashPassword("Owner12345"), hashPassword("Owner12345")]);
    expect(a).not.toBe(b);
    await expect(verifyPassword("Owner12345", a)).resolves.toBe(true);
    await expect(verifyPassword("Owner12345", b)).resolves.toBe(true);
  });

  it("stores salt and key as hex separated by a colon", async () => {
    const stored = await hashPassword("Owner12345");
    const [salt, key] = stored.split(":");
    expect(salt).toMatch(/^[0-9a-f]{32}$/);
    expect(key).toMatch(/^[0-9a-f]{128}$/);
  });

  it("treats malformed stored values as a mismatch instead of throwing", async () => {
    // 脏数据不应让登录接口 500，只应判定为"密码不匹配"。
    await expect(verifyPassword("Owner12345", "")).resolves.toBe(false);
    await expect(verifyPassword("Owner12345", "no-colon")).resolves.toBe(false);
    await expect(verifyPassword("Owner12345", "salt:short")).resolves.toBe(false);
    await expect(verifyPassword("Owner12345", ":")).resolves.toBe(false);
  });
});

describe("validatePasswordStrength", () => {
  it("accepts a compliant password", () => {
    expect(validatePasswordStrength("Owner12345")).toBeNull();
  });

  it("rejects passwords shorter than the minimum", () => {
    const short = "Aa1".padEnd(PASSWORD_MIN_LENGTH - 1, "x");
    expect(validatePasswordStrength(short)).toBe(`密码至少 ${PASSWORD_MIN_LENGTH} 位`);
  });

  it("rejects passwords longer than the maximum", () => {
    const long = `Aa1${"x".repeat(PASSWORD_MAX_LENGTH)}`;
    expect(validatePasswordStrength(long)).toBe(`密码最多 ${PASSWORD_MAX_LENGTH} 位`);
  });

  it("requires both letters and digits", () => {
    expect(validatePasswordStrength("abcdefgh")).toBe("密码需同时包含字母与数字");
    expect(validatePasswordStrength("12345678")).toBe("密码需同时包含字母与数字");
  });

  it("accepts mixed case and symbols as long as letters and digits exist", () => {
    expect(validatePasswordStrength("aB3!@#$%^")).toBeNull();
  });
});
