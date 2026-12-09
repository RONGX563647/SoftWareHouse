import type { SsoProvider } from "@/features/auth/sso";
import { LoginForm } from "@/features/auth/components/login-form";

/** 登录页左侧品牌区（品牌内容，不参与登录逻辑）。 */
function BrandPanel() {
  return (
    <aside className="login-brand relative flex flex-col overflow-hidden bg-gradient-to-br from-[#1e3a8a] via-[#2563eb] to-[#3b82f6] p-7 text-white lg:p-10">
      <div className="relative z-10 flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-lg border border-white/80 bg-white/10 text-xs font-bold">
          AI
        </span>
        <span className="leading-tight">
          <b className="block text-[15px]">软件工厂</b>
          <small className="block text-[9px] uppercase tracking-[0.16em] text-white/70">
            SoftFactory
          </small>
        </span>
      </div>

      <h1 className="relative z-10 mt-6 text-2xl font-bold leading-snug tracking-tight lg:mt-12 lg:text-[32px]">
        让 AI 与团队
        <br />
        一起交付软件
      </h1>
      <p className="relative z-10 mt-3 max-w-80 text-xs leading-7 text-white/80">
        需求、编码、审查、测试、发布全链路协作，所有过程可追溯。
      </p>

      <ul className="relative z-10 mt-8 hidden flex-col gap-3 lg:flex">
        {["Agent 协作完成研发阶段", "流水线与发布全程可追溯", "项目知识自动沉淀与检索"].map(
          (item) => (
            <li className="flex items-center gap-2.5 text-xs text-white/90" key={item}>
              <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-white/20 text-[10px]">
                ✓
              </span>
              <span>{item}</span>
            </li>
          ),
        )}
      </ul>

      <div className="relative z-10 mt-6 text-[10px] text-white/60 lg:mt-auto lg:pt-8">
        {process.env.NEXT_PUBLIC_ENV_LABEL ?? "企业级研发协作"}
      </div>
    </aside>
  );
}

export function LoginShell({
  returnTo,
  ssoProviders,
  urlError,
}: {
  returnTo: string;
  ssoProviders: SsoProvider[];
  urlError?: string;
}) {
  return (
    <div className="login-page flex min-h-screen items-center justify-center px-5 py-8">
      <div className="login-shell grid w-full overflow-hidden rounded-2xl border bg-card shadow-[0_28px_80px_rgba(17,24,39,0.14)] lg:grid-cols-[1.02fr_0.98fr]">
        <BrandPanel />

        <main className="flex flex-col justify-center p-7 lg:p-11">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight">登录</h2>
            <p className="mt-1 text-xs text-muted-foreground">使用企业账号登录软件工厂</p>
          </div>
          <LoginForm returnTo={returnTo} ssoProviders={ssoProviders} urlError={urlError} />
        </main>
      </div>
    </div>
  );
}
