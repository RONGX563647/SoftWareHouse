import { getSessionUser } from "@/server/session";
import { sanitizeReturnTo } from "@/server/redirect";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginShell } from "@/features/auth/components/login-shell";
import { getSsoProviders } from "@/features/auth/sso";

export const metadata: Metadata = {
  title: "登录 · AI 软件工厂",
  description: "使用企业账号登录软件工厂",
};

interface LoginPageProps {
  searchParams: Promise<{
    returnTo?: string | string[];
    callbackUrl?: string | string[];
    error?: string | string[];
    code?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getSessionUser();
  const params = await searchParams;
  const rawReturnTo = firstValue(params.returnTo) ?? firstValue(params.callbackUrl);
  const returnTo = sanitizeReturnTo(rawReturnTo);

  // 已登录用户直接进入目标页，不再渲染表单（需求文档 §5.4）
  if (user) redirect(returnTo);

  return (
    <LoginShell
      returnTo={returnTo}
      ssoProviders={getSsoProviders()}
      // Auth.js 回跳形如 ?error=CredentialsSignin&code=<业务码>，优先使用 code
      urlError={firstValue(params.code) ?? firstValue(params.error)}
    />
  );
}
