"use client";

import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export interface NavItem {
  href: string;
  label: string;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export function SidebarNav({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

  return (
    <nav className="mt-6 flex flex-col gap-5" aria-label="主导航">
      {groups.map((group, index) => (
        <div key={group.label ?? `group-${index}`}>
          {group.label ? (
            <p className="mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
              {group.label}
            </p>
          ) : null}
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <Link
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2.5 py-[7px] text-[13px] transition-colors",
                  isActive(item.href)
                    ? "bg-accent font-semibold text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                href={item.href}
                key={item.href}
              >
                <span className="truncate">{item.label}</span>
                {isActive(item.href) ? (
                  <ChevronRight className="ml-auto size-3.5 opacity-60" />
                ) : null}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

const TOPBAR_TITLES: Record<string, string> = {
  "/dashboard": "工作台",
  "/projects": "项目",
  "/requirements": "需求池",
  "/todos": "待办",
  "/ai": "AI 工作台",
  "/pipelines": "流水线",
  "/artifacts": "产物中心",
  "/knowledge": "知识库",
  "/agents": "智能体",
  "/metrics": "度量分析",
  "/settings": "设置",
};

export function AppTopbar({ actions }: { actions?: ReactNode }) {
  const pathname = usePathname();
  const title = TOPBAR_TITLES[pathname] ?? "工作台";

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-card px-5">
      <p className="text-xs text-muted-foreground">
        AI 软件工厂 / <b className="font-semibold text-foreground">{title}</b>
      </p>
      <div className="flex-1" />
      {actions}
    </header>
  );
}
