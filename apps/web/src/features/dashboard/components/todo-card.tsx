"use client";

import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import type { TodoItem } from "../queries";
import { EmptyState } from "./dash-card";

const KIND_LABELS: Record<TodoItem["kind"], string> = {
  task: "任务",
  review: "代码审查",
  alert: "流水线",
  clarify: "待澄清",
  accept: "待验收",
};

/** 标签配色按"是否需要我立刻动手"分档，而不是按类型随意上色。 */
const KIND_CLASSES: Record<TodoItem["kind"], string> = {
  task: "bg-accent text-accent-foreground",
  review: "bg-[color-mix(in_srgb,var(--color-success)_12%,white)] text-[var(--color-success)]",
  alert: "bg-[color-mix(in_srgb,var(--color-danger)_10%,white)] text-[var(--color-danger)]",
  clarify: "bg-[color-mix(in_srgb,var(--color-warning)_14%,white)] text-[#b45309]",
  accept: "bg-[color-mix(in_srgb,var(--color-success)_12%,white)] text-[var(--color-success)]",
};

const ACTION_LABELS: Record<TodoItem["kind"], string> = {
  task: "开始",
  review: "审查",
  alert: "查看",
  clarify: "回答",
  accept: "验收",
};

function relativeTime(date: Date, now: number): string {
  const diff = now - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  return `${days} 天前`;
}

function TodoRow({ item }: { item: TodoItem }) {
  // 服务端渲染与客户端水合时间不同，用固定基准避免 hydration 不一致。
  const [now] = useState(() => Date.now());

  return (
    <li className="flex items-start gap-3 border-b py-2.5 last:border-b-0">
      <span
        className={cn(
          "mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium",
          KIND_CLASSES[item.kind],
        )}
      >
        {KIND_LABELS[item.kind]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] leading-5">{item.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
          <span className="truncate">{item.projectName}</span>
          <span aria-hidden>·</span>
          <span>{item.meta}</span>
          <span aria-hidden>·</span>
          <span>{relativeTime(item.updatedAt, now)}</span>
        </p>
      </div>
      <button
        className="shrink-0 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        type="button"
        disabled
        title="处理页将在后续版本开放"
      >
        {ACTION_LABELS[item.kind]}
      </button>
    </li>
  );
}

/**
 * 待办卡片。
 *
 * 页签只显示当前视角真正有数据的分类：产品视角不显示"代码审查"，
 * 开发者不显示"产物验收"。空分类仍然渲染（带空态），因为页签数量稳定，
 * 用户不会因为某天没数据就以为功能消失了。
 */
export function TodoCard({
  tabs,
  items,
}: {
  tabs: readonly TodoItem["kind"][];
  items: TodoItem[];
}) {
  const [active, setActive] = useState(tabs[0]);
  if (tabs.length === 0) return null;

  return (
    <Tabs value={active} onValueChange={(value) => setActive(value as TodoItem["kind"])}>
      <TabsList className="mb-1 bg-transparent p-0" variant="line">
        {tabs.map((kind) => {
          const count = items.filter((item) => item.kind === kind).length;
          return (
            <TabsTrigger className="gap-1.5 px-2 text-[12px]" key={kind} value={kind}>
              {KIND_LABELS[kind]}
              <span className="rounded bg-muted px-1 text-[10px] tabular-nums text-muted-foreground">
                {count}
              </span>
            </TabsTrigger>
          );
        })}
      </TabsList>
      {tabs.map((kind) => {
        const rows = items.filter((item) => item.kind === kind).slice(0, 6);
        return (
          <TabsContent key={kind} value={kind}>
            {rows.length === 0 ? (
              <EmptyState message={`暂无${KIND_LABELS[kind]}类待办`} />
            ) : (
              <ul className="mt-1">
                {rows.map((item) => (
                  <TodoRow item={item} key={`${item.kind}-${item.id}`} />
                ))}
              </ul>
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
