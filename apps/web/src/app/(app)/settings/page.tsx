import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuditPanel } from "@/features/settings/components/audit-panel";
import { MembersPanel } from "@/features/settings/components/members-panel";
import { PermissionMatrixPanel } from "@/features/settings/components/permission-matrix-panel";
import { canOrg } from "@softfactory/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listAuditLogs } from "@/server/audit-query";
import { getMemberStats, listMembers } from "@/server/org-members";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "设置 · AI 软件工厂",
};

interface TabSpec {
  value: string;
  label: string;
  content: React.ReactNode;
}

export default async function SettingsPage() {
  const user = await requireUser("/settings");
  const canManage = canOrg(user.orgRole, "org:manage_member");
  const canViewAudit = canOrg(user.orgRole, "org:view_audit");

  // 权限不足直接 404，不泄露页面存在性（技术文档 06 §6.1）
  if (!canManage && !canViewAudit) notFound();

  const tenantId = user.tenantId;
  if (!tenantId) {
    return (
      <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
        当前账号未绑定组织，无法管理成员。
      </div>
    );
  }

  const [members, stats, audits] = await Promise.all([
    canManage ? listMembers(tenantId, user.id) : Promise.resolve([]),
    canManage ? getMemberStats(tenantId) : Promise.resolve(null),
    canViewAudit ? listAuditLogs(tenantId, { limit: 50 }) : Promise.resolve([]),
  ]);

  const tabs: TabSpec[] = [];
  if (canManage) {
    tabs.push({
      value: "members",
      label: "成员",
      content: <MembersPanel canManage members={members} viewerRole={user.orgRole} />,
    });
  }
  tabs.push({
    value: "permissions",
    label: "角色权限",
    content: <PermissionMatrixPanel />,
  });
  if (canViewAudit) {
    tabs.push({ value: "audit", label: "审计日志", content: <AuditPanel logs={audits} /> });
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs text-muted-foreground">组织治理</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">设置</h1>
        <p className="mt-1.5 text-xs text-muted-foreground">
          管理成员账号、查看角色权限矩阵与审计日志。权限判定统一由服务端
          <code className="mx-1 rounded bg-muted px-1">can()</code>
          执行，前端仅控制展示。
        </p>
      </header>

      {stats ? <SettingsStats stats={stats} /> : null}

      <Tabs defaultValue={tabs[0]?.value}>
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) => (
          <TabsContent className="mt-4" key={tab.value} value={tab.value}>
            {tab.content}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function SettingsStats({
  stats,
}: {
  stats: { total: number; active: number; disabled: number; byRole: Record<string, number> };
}) {
  const items = [
    { label: "成员总数", value: String(stats.total) },
    { label: "启用账号", value: String(stats.active) },
    { label: "已禁用", value: String(stats.disabled) },
    { label: "所有者 / 管理员", value: `${stats.byRole.owner ?? 0} / ${stats.byRole.admin ?? 0}` },
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div className="rounded-lg border bg-card p-4" key={item.label}>
          <p className="text-xs text-muted-foreground">{item.label}</p>
          <p className="mt-1.5 text-2xl font-semibold">{item.value}</p>
        </div>
      ))}
    </section>
  );
}
