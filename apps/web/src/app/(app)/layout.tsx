import { UserMenu } from "@/components/shared/user-menu";
import { AppTopbar, SidebarNav, type NavGroup } from "@/components/shared/sidebar-nav";
import { canOrg } from "@softfactory/core";
import Link from "next/link";
import type { ReactNode } from "react";
import { requireUser } from "@/server/session";

const BASE_GROUPS: NavGroup[] = [
  {
    label: "协作",
    items: [
      { href: "/dashboard", label: "工作台" },
      { href: "/projects", label: "项目" },
      { href: "/requirements", label: "需求池" },
      { href: "/todos", label: "待办" },
    ],
  },
  {
    label: "交付",
    items: [
      { href: "/ai", label: "AI 工作台" },
      { href: "/pipelines", label: "流水线" },
      { href: "/artifacts", label: "产物中心" },
      { href: "/knowledge", label: "知识库" },
    ],
  },
  {
    label: "治理",
    items: [
      { href: "/agents", label: "智能体" },
      { href: "/metrics", label: "度量分析" },
    ],
  },
];

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  const groups: NavGroup[] = BASE_GROUPS.map((group) => ({
    ...group,
    items: [...group.items],
  }));

  if (canOrg(user.orgRole, "org:manage_member") || canOrg(user.orgRole, "org:view_audit")) {
    groups.push({ label: "管理", items: [{ href: "/settings", label: "设置" }] });
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-[216px] shrink-0 flex-col border-r bg-card md:flex">
        <div className="flex items-center gap-2.5 px-4 pb-3 pt-4">
          <span className="flex size-[30px] items-center justify-center rounded-md border border-foreground/80 bg-card text-[11px] font-bold">
            AI
          </span>
          <span className="leading-tight">
            <b className="block text-sm">软件工厂</b>
            <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              SoftFactory
            </span>
          </span>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-4">
          <SidebarNav groups={groups} />
        </div>
        <div className="border-t px-3.5 py-3 text-[11px] text-muted-foreground">
          <p className="truncate font-medium text-foreground">{user.department ?? "研发中心"}</p>
          <p className="mt-0.5 truncate">{user.email}</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopbar
          actions={
            <UserMenu
              canManageMembers={canOrg(user.orgRole, "org:manage_member")}
              department={user.department}
              email={user.email}
              name={user.name ?? user.email ?? "成员"}
              orgRole={user.orgRole}
            />
          }
        />
        <main className="min-w-0 flex-1 px-5 py-6 lg:px-8">{children}</main>
        <footer className="border-t px-5 py-3 text-[11px] text-muted-foreground lg:px-8">
          <Link className="hover:underline" href="/dashboard">
            AI 软件工厂
          </Link>
          <span className="mx-1.5">·</span>
          需求、任务、流水线、产物与 Agent 一体化协作
        </footer>
      </div>
    </div>
  );
}
