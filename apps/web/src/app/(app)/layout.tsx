import Link from "next/link";
import type { ReactNode } from "react";

const navigation = [
  { href: "/dashboard", label: "工作台" },
  { href: "/projects", label: "项目" },
  { href: "/requirements", label: "需求池" },
  { href: "/todos", label: "待办" },
  { href: "/ai", label: "AI 工作台" },
  { href: "/pipelines", label: "流水线" },
  { href: "/artifacts", label: "产物中心" },
  { href: "/knowledge", label: "知识库" },
  { href: "/agents", label: "智能体" },
  { href: "/metrics", label: "度量分析" },
  { href: "/settings", label: "设置" },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-60 shrink-0 border-r bg-card px-4 py-6 md:block">
        <Link className="block px-2 text-sm font-semibold" href="/">
          SoftFactory
        </Link>
        <nav className="mt-6 space-y-1">
          {navigation.map((item) => (
            <Link
              className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-6 py-8 lg:px-10">{children}</main>
    </div>
  );
}
