import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/**
 * 工作台卡片外壳。
 * 统一圆角、边框、内边距与标题排版，避免每个复合卡片各写一套间距。
 */
export function DashCard({
  title,
  hint,
  action,
  children,
  bodyClassName,
  className,
}: {
  title: string;
  hint?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
  className?: string;
}) {
  return (
    <section
      className={cn("rounded-xl border bg-card shadow-[0_1px_2px_rgba(16,24,40,0.04)]", className)}
    >
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <h2 className="text-[13px] font-semibold tracking-tight">{title}</h2>
        {hint ? <span className="text-[11px] text-muted-foreground">{hint}</span> : null}
        <div className="ml-auto flex items-center gap-2">{action}</div>
      </header>
      <div className={cn("px-4 py-3.5", bodyClassName)}>{children}</div>
    </section>
  );
}

/** KPI 卡片：大数字 + 一行解释，颜色只表达"需要关注"与否。 */
export function KpiCard({
  label,
  value,
  delta,
  tone = "neutral",
}: {
  label: string;
  value: ReactNode;
  delta?: string;
  tone?: "neutral" | "good" | "warn" | "bad";
}) {
  const toneClass = {
    neutral: "text-muted-foreground",
    good: "text-[var(--color-success)]",
    warn: "text-[var(--color-warning)]",
    bad: "text-[var(--color-danger)]",
  }[tone];

  return (
    <div className="rounded-xl border bg-card px-4 py-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow hover:shadow-[0_2px_8px_rgba(16,24,40,0.06)]">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-[26px] font-semibold leading-none tracking-tight tabular-nums">
        {value}
      </p>
      {delta ? <p className={cn("mt-2 text-[11px]", toneClass)}>{delta}</p> : null}
    </div>
  );
}

/** 空态：没有数据时也解释"为什么没有"，不留白板。 */
export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 py-10 text-center">
      <p className="text-[12px] text-muted-foreground">{message}</p>
    </div>
  );
}
