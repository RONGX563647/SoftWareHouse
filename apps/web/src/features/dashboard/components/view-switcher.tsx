"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { DASHBOARD_VIEWS, DASHBOARD_VIEW_LABELS, type DashboardView } from "../view";

/**
 * 右上角视角切换（原型上的「负责人 / 开发者 / 产品」）。
 *
 * 用 URL query 而不是 localStorage：视角要能分享、能进浏览器历史，
 * 刷新后保持。切换用 `router.replace` 避免污染后退栈——
 * 在三个视角之间来回点不值得留下三条历史记录。
 */
export function ViewSwitcher({
  current,
  available,
}: {
  current: DashboardView;
  available: readonly DashboardView[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const select = (view: DashboardView) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", view);
    router.replace(`/dashboard?${params.toString()}`, { scroll: false });
  };

  return (
    <div
      className="flex items-center rounded-lg border bg-muted/50 p-0.5"
      role="tablist"
      aria-label="切换工作台视角"
    >
      {DASHBOARD_VIEWS.filter((view) => available.includes(view)).map((view) => (
        <button
          aria-selected={current === view}
          className={cn(
            "rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors",
            current === view
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
          key={view}
          onClick={() => select(view)}
          role="tab"
          type="button"
        >
          {DASHBOARD_VIEW_LABELS[view]}
        </button>
      ))}
    </div>
  );
}
