export const MAX_ACCOUNT_LENGTH = 254;
const ACCOUNT_PATTERN = /^[^\s@]+@[^\s@]+$/;

export interface FieldErrors {
  account?: string;
  password?: string;
}

/** 前端表单校验（需求文档 §4）：必填、账号格式与长度、密码非空。 */
export function validateLoginFields(account: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmed = account.trim();

  if (!trimmed) {
    errors.account = "请输入账号或邮箱";
  } else if (trimmed.length > MAX_ACCOUNT_LENGTH || !ACCOUNT_PATTERN.test(trimmed)) {
    errors.account = "请输入有效的邮箱或账号";
  }

  if (!password) errors.password = "请输入密码";

  return errors;
}

/** 只接受站内相对路径，作为登录成功后的兜底跳转目标。 */
export function isSameOriginPath(url: string): boolean {
  return url.startsWith("/") && !url.startsWith("//") && !url.includes("\\");
}

/** 登录请求超时保护（需求文档 §5.2：建议 15s）。 */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch(() => {
        clearTimeout(timer);
        resolve(null);
      });
  });
}
