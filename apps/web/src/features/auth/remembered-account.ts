import { REMEMBERED_ACCOUNT_KEY, REMEMBERED_ACCOUNT_TTL_MS } from "./login-errors";

/** 读取已记住的账号；过期或损坏时清除并返回空串。只存账号，不存密码/令牌。 */
export function readRememberedAccount(): string {
  try {
    const raw = window.localStorage.getItem(REMEMBERED_ACCOUNT_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { account?: unknown; savedAt?: unknown };
    if (typeof parsed.account !== "string" || typeof parsed.savedAt !== "number") return "";
    if (Date.now() - parsed.savedAt > REMEMBERED_ACCOUNT_TTL_MS) {
      window.localStorage.removeItem(REMEMBERED_ACCOUNT_KEY);
      return "";
    }
    return parsed.account;
  } catch {
    return "";
  }
}

export function persistRememberedAccount(account: string, remember: boolean): void {
  try {
    if (!remember || !account) {
      window.localStorage.removeItem(REMEMBERED_ACCOUNT_KEY);
      return;
    }
    window.localStorage.setItem(
      REMEMBERED_ACCOUNT_KEY,
      JSON.stringify({ account, savedAt: Date.now() }),
    );
  } catch {
    // 隐私模式或存储不可用时静默降级
  }
}
