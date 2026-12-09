import { describe, expect, it } from "vitest";
import {
  MAX_ACCOUNT_LENGTH,
  isSameOriginPath,
  validateLoginFields,
  withTimeout,
} from "../../../src/features/auth/login-form-utils";

describe("validateLoginFields", () => {
  it("accepts a well-formed account and password", () => {
    expect(validateLoginFields("owner@softfactory.dev", "Owner12345")).toEqual({});
  });

  it("rejects an empty account", () => {
    expect(validateLoginFields("   ", "x").account).toBe("请输入账号或邮箱");
  });

  it("rejects an account without an @", () => {
    expect(validateLoginFields("owner", "x").account).toBe("请输入有效的邮箱或账号");
  });

  it("rejects an account longer than the limit", () => {
    const long = `${"a".repeat(MAX_ACCOUNT_LENGTH)}@x.dev`;
    expect(validateLoginFields(long, "x").account).toBe("请输入有效的邮箱或账号");
  });

  it("rejects an empty password", () => {
    expect(validateLoginFields("owner@softfactory.dev", "").password).toBe("请输入密码");
  });

  it("reports both fields at once", () => {
    const errors = validateLoginFields("", "");
    expect(errors.account).toBeTruthy();
    expect(errors.password).toBeTruthy();
  });
});

describe("isSameOriginPath", () => {
  it("accepts same-origin absolute paths", () => {
    expect(isSameOriginPath("/dashboard")).toBe(true);
    expect(isSameOriginPath("/settings?tab=members")).toBe(true);
  });

  it("rejects protocol-relative and scheme URLs", () => {
    expect(isSameOriginPath("//evil.example")).toBe(false);
    expect(isSameOriginPath("https://evil.example")).toBe(false);
  });

  it("rejects backslash bypasses and relative paths", () => {
    expect(isSameOriginPath("///evil.example")).toBe(false);
    expect(isSameOriginPath("dashboard")).toBe(false);
  });
});

describe("withTimeout", () => {
  it("resolves with the value when it settles in time", async () => {
    await expect(withTimeout(Promise.resolve("ok"), 100)).resolves.toBe("ok");
  });

  it("resolves with null when the promise outlives the timeout", async () => {
    const slow = new Promise<string>((resolve) => setTimeout(() => resolve("late"), 50));
    await expect(withTimeout(slow, 5)).resolves.toBeNull();
  });

  it("resolves with null instead of rejecting", async () => {
    // 登录请求失败必须变成可展示的提示，不能让异常冒泡成未处理拒绝。
    await expect(withTimeout(Promise.reject(new Error("boom")), 100)).resolves.toBeNull();
  });
});
