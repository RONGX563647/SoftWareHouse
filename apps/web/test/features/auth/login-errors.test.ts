import { describe, expect, it } from "vitest";
import { LOGIN_ERROR_MESSAGES, resolveLoginError } from "../../../src/features/auth/login-errors";

describe("resolveLoginError", () => {
  it("returns null for empty input", () => {
    expect(resolveLoginError()).toBeNull();
    expect(resolveLoginError(null)).toBeNull();
    expect(resolveLoginError("")).toBeNull();
  });

  it("maps each business code to its user-facing message", () => {
    expect(resolveLoginError("credentials")).toBe("账号或密码错误，请重试");
    expect(resolveLoginError("throttled")).toBe("登录尝试过于频繁，请稍后再试");
    expect(resolveLoginError("account_disabled")).toBe("账号不可用，请联系管理员");
  });

  it("is case-insensitive and trims whitespace", () => {
    // Auth.js 有时回传 `AccessDenied`、`CredentialsSignin` 这类大小写混合的标识。
    expect(resolveLoginError(" AccessDenied ")).toBe(LOGIN_ERROR_MESSAGES.accessdenied);
  });

  it("falls back to a generic message for unknown codes", () => {
    // 未知错误码不得原样回显给用户，避免泄露内部实现细节。
    expect(resolveLoginError("some_internal_failure")).toBe("账号或密码错误，请重试");
  });
});
