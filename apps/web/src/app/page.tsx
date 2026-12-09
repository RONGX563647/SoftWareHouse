import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-2xl rounded-xl border bg-card p-10 shadow-sm">
        <p className="text-sm font-medium text-muted-foreground">SoftFactory</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">AI 软件工厂</h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          项目框架已初始化：Next.js 16、Tailwind CSS v4、shadcn/ui、Prisma、Keycloak/Auth.js 骨架与
          Monorepo 工程配置。业务模块将按阶段方案逐步落地。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            href="/dashboard"
          >
            进入工作台
          </Link>
          <Link
            className="rounded-md border px-4 py-2 text-sm font-medium text-foreground"
            href="/login"
          >
            登录页
          </Link>
        </div>
      </div>
    </main>
  );
}
