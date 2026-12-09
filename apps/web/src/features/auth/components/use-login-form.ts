"use client";

import { LOGIN_TIMEOUT_MS, resolveLoginError } from "@/features/auth/login-errors";
import {
  isSameOriginPath,
  validateLoginFields,
  withTimeout,
  type FieldErrors,
} from "@/features/auth/login-form-utils";
import {
  persistRememberedAccount,
  readRememberedAccount,
} from "@/features/auth/remembered-account";
import type { SsoProvider } from "@/features/auth/sso";
import { requestPasswordResetAction } from "@/features/settings/actions";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

interface SubmitOutcome {
  ok: boolean;
  message?: string;
  /** 凭证错误：保留账号、清空密码、聚焦密码框 */
  clearPassword?: boolean;
  url?: string | null;
}

async function submitCredentials(
  account: string,
  password: string,
  returnTo: string,
): Promise<SubmitOutcome> {
  const result = await withTimeout(
    signIn("credentials", {
      username: account.trim(),
      password,
      redirect: false,
      redirectTo: returnTo,
    }),
    LOGIN_TIMEOUT_MS,
  );

  if (!result) return { ok: false, message: "登录超时，请重试" };
  if (result.error || !result.ok) {
    const isCredentials = result.code === "credentials" || result.error === "CredentialsSignin";
    return {
      ok: false,
      message: resolveLoginError(result.code ?? result.error) ?? "账号或密码错误，请重试",
      clearPassword: isCredentials,
    };
  }
  return { ok: true, url: result.url };
}

/** 登录表单的全部状态与副作用，组件只负责渲染。 */
export function useLoginForm(returnTo: string, urlError?: string) {
  const router = useRouter();
  const accountRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(() => resolveLoginError(urlError));
  const [pending, setPending] = useState(false);
  const [ssoPending, setSsoPending] = useState<string | null>(null);
  const [forgotHint, setForgotHint] = useState<string | null>(null);

  useEffect(() => {
    const saved = readRememberedAccount();
    if (saved) {
      setAccount(saved);
      setRemember(true);
    }
  }, []);

  const disabled = pending || Boolean(ssoPending);

  const setAccountInput = useCallback((value: string) => {
    setAccount(value);
    setFieldErrors({});
    setFormError(null);
  }, []);

  const setPasswordInput = useCallback((value: string) => {
    setPassword(value);
    setFieldErrors({});
    setFormError(null);
  }, []);

  const toggleRemember = useCallback((next: boolean) => {
    setRemember(next);
    if (!next) persistRememberedAccount("", false);
  }, []);

  const applyOutcome = useCallback(
    (outcome: SubmitOutcome) => {
      if (!outcome.ok) {
        setFormError(outcome.message ?? null);
        if (!outcome.clearPassword) return;
        setPassword("");
        passwordRef.current?.focus();
        return;
      }
      persistRememberedAccount(account.trim(), remember);
      router.replace(outcome.url && isSameOriginPath(outcome.url) ? outcome.url : returnTo);
      router.refresh();
    },
    [account, remember, returnTo, router],
  );

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (disabled) return;

      setForgotHint(null);
      const errors = validateLoginFields(account, password);
      if (errors.account || errors.password) {
        setFieldErrors(errors);
        setFormError(null);
        (errors.account ? accountRef : passwordRef).current?.focus();
        return;
      }

      setFieldErrors({});
      setFormError(null);
      setPending(true);
      try {
        applyOutcome(await submitCredentials(account, password, returnTo));
      } catch {
        setFormError(resolveLoginError("network") ?? "登录服务暂不可用，请稍后重试");
      } finally {
        setPending(false);
      }
    },
    [account, password, returnTo, disabled, applyOutcome],
  );

  const handleSso = useCallback(
    async (provider: SsoProvider) => {
      if (disabled) return;
      setFormError(null);
      setSsoPending(provider.id);
      try {
        await signIn(provider.id, { redirectTo: returnTo });
      } catch {
        setFormError(resolveLoginError("oauth") ?? "登录已取消或校验失败，请重试");
        setSsoPending(null);
      }
    },
    [disabled, returnTo],
  );

  const handleForgot = useCallback(async () => {
    setForgotHint("请联系管理员重置密码，或使用企业 SSO 登录。");
    try {
      const formData = new FormData();
      formData.set("email", account.trim());
      await requestPasswordResetAction(formData);
    } catch {
      /* 忽略：提示已展示 */
    }
  }, [account]);

  return {
    account,
    password,
    remember,
    fieldErrors,
    formError,
    forgotHint,
    pending,
    ssoPending,
    disabled,
    accountRef,
    passwordRef,
    setAccountInput,
    setPasswordInput,
    toggleRemember,
    handleSubmit,
    handleSso,
    handleForgot,
  };
}
