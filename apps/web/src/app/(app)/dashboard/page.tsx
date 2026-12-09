import { Badge } from "@/components/ui/badge";
import { ORG_ROLE_LABELS, canOrg } from "@softfactory/core";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "工作台 · AI 软件工厂",
};

const kpis = [
  { label: "进行中项目", value: "12", hint: "本周 +2" },
  { label: "待审核", value: "8", hint: "需负责人处理" },
  { label: "待验收", value: "5", hint: "产物与需求" },
  { label: "阻塞项", value: "2", hint: "高风险" },
];

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const canManageMembers = canOrg(user.orgRole, "org:manage_member");
  const canViewAudit = canOrg(user.orgRole, "org:view_audit");

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs text-muted-foreground">工作台</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">
          {user.name ?? user.email}，欢迎回来
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">{ORG_ROLE_LABELS[user.orgRole]}</Badge>
          {user.department ? <span>{user.department}</span> : null}
          <span>·</span>
          <span>{user.email}</span>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div className="rounded-lg border bg-card p-4 shadow-sm" key={kpi.label}>
            <p className="text-xs text-muted-foreground">{kpi.label}</p>
            <p className="mt-1.5 text-2xl font-semibold">{kpi.value}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{kpi.hint}</p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border bg-card p-5">
        <h2 className="text-sm font-semibold">当前账号权限</h2>
        <ul className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
          <li>· 组织角色由服务端会话返回，前端不推断角色</li>
          <li>· 所有写操作在 Server Action 内再次校验 can()</li>
          <li>· 权限不足的页面返回 404，不泄露资源存在性</li>
          <li>· 角色或密码变更会提升 tokenVersion，旧会话立即失效</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {canManageMembers || canViewAudit ? (
            <Link
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              href="/settings"
            >
              进入设置
            </Link>
          ) : null}
          <Link
            className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
            href="/projects"
          >
            项目
          </Link>
          <Link
            className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
            href="/requirements"
          >
            需求池
          </Link>
        </div>
      </section>
    </div>
  );
}
