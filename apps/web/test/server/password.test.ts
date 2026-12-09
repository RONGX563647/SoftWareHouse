import { describe, expect, it } from "vitest";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
  verifyPasswordConstantTime,
} from "../../src/server/password";

/**
 * scrypt 单次约 30ms，因此超过这个阈值说明确实跑了一次哈希计算。
 * 取 5ms 以容忍慢机器抖动，同时仍远高于“直接 return false”的耗时。
 */
const SCRYPT_RAN_MS = 5;

async function elapsedMs(fn: () => Promise<unknown>): Promise<number> {
  const startedAt = process.hrtime.bigint();
  await fn();
  return Number(process.hrtime.bigint() - startedAt) / 1e6;
}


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

describe("verifyPasswordConstantTime", () => {
  it("behaves like verifyPassword when a hash exists", async () => {
    const stored = await hashPassword("Owner12345");
    await expect(verifyPasswordConstantTime("Owner12345", stored)).resolves.toBe(true);
    await expect(verifyPasswordConstantTime("Owner12346", stored)).resolves.toBe(false);
  });

  it("never accepts a missing hash", async () => {
    await expect(verifyPasswordConstantTime("Owner12345", null)).resolves.toBe(false);
    await expect(verifyPasswordConstantTime("Owner12345", undefined)).resolves.toBe(false);
    await expect(verifyPasswordConstantTime("Owner12345", "")).resolves.toBe(false);
  });

  it("never accepts a malformed hash", async () => {
    await expect(verifyPasswordConstantTime("Owner12345", "not-a-hash")).resolves.toBe(false);
    await expect(verifyPasswordConstantTime("Owner12345", "salt:")).resolves.toBe(false);
  });

  /**
   * 回归用例：`verifyPassword` 在哈希缺失时立即返回 false，使“账号不存在”
   * 比“密码错误”快一整个 scrypt（实测 ~30ms），构成账号枚举的时序 oracle。
   */
  it("still spends scrypt time when the account does not exist", async () => {
    const ms = await elapsedMs(() => verifyPasswordConstantTime("WrongPass123", null));
    expect(ms).toBeGreaterThan(SCRYPT_RAN_MS);
  });

  it("spends comparable time with and without a stored hash", async () => {
    const stored = await hashPassword("Owner12345");
    const withHash: number[] = [];
    const withoutHash: number[] = [];
    for (let i = 0; i < 3; i += 1) {
      withHash.push(await elapsedMs(() => verifyPasswordConstantTime("WrongPass123", stored)));
      withoutHash.push(await elapsedMs(() => verifyPasswordConstantTime("WrongPass123", null)));
    }
    const median = (values: number[]): number => values.sort((a, b) => a - b)[1] ?? 0;
    const ratio = median(withHash) / Math.max(median(withoutHash), 1);

    // 两条路径都应各跑一次 scrypt，耗时应处于同一量级
    expect(ratio).toBeGreaterThan(0.4);
    expect(ratio).toBeLessThan(2.5);
  });
});
