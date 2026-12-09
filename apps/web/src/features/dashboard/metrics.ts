import type { DashboardView } from "./view";

/**
 * 工作台各项计数的纯计算逻辑。
 *
 * 抽出来是因为这些规则最容易写错且最难在页面上验证：
 * "今日 AI 完成任务"跨不跨时区、"本周"从周一还是从今天倒推 7 天、
 * 阻塞项算不算已关闭的。放进纯函数就能用测试锁住，不用连数据库。
 */

export interface DayBucket {
  /** 用于 x 轴显示，已是用户本地时区的 MM/DD。 */
  label: string;
  /** 当天计数。 */
  value: number;
}

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/**
 * 按自然日分组，返回最近 `days` 天（含今天）的计数。
 *
 * 用自然日而不是"过去 168 小时"，因为图表 x 轴写的是日期，
 * 滚动窗口会出现同一天被切成两段的情况。
 */
export function bucketByDay(
  dates: readonly Date[],
  days: number,
  now: Date = new Date(),
): DayBucket[] {
  const today = startOfDay(now);
  const buckets: DayBucket[] = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    buckets.push({
      label: `${String(day.getMonth() + 1).padStart(2, "0")}/${String(day.getDate()).padStart(2, "0")}`,
      value: 0,
    });
  }

  const index = new Map<number, number>();
  for (let i = 0; i < days; i += 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - (days - 1 - i));
    index.set(startOfDay(day).getTime(), i);
  }

  for (const date of dates) {
    const slot = index.get(startOfDay(date).getTime());
    // buckets 与 index 同长度，slot 必存在；这里显式判空是为了满足
    // noUncheckedIndexedAccess，不依赖“必存在”这种隐含假设。
    const bucket = slot === undefined ? undefined : buckets[slot];
    if (bucket) bucket.value += 1;
  }

  return buckets;
}

/** 今天 00:00 起的计数，用于"今日 AI 完成任务"这类 KPI。 */
export function countSinceToday(dates: readonly Date[], now: Date = new Date()): number {
  const today = startOfDay(now).getTime();
  return dates.filter((date) => date.getTime() >= today).length;
}

/**
 * 环比：本期相对上一期的百分比变化。
 * 上期为 0 时不报百分比（除零无意义），返回 `null` 让 UI 显示 "—"。
 */
export function changeRate(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export interface DistributionRow {
  label: string;
  value: number;
  percent: number;
}

/**
 * 把计数转成百分比分布，百分比之和保证为 100（余数补给最大项）。
 *
 * 直接对每项 `Math.round` 会出现 41+32+15+12=100 但 33.3×3 变成 99 的情况；
 * 这里的做法是四舍五入后把差额补到占比最大的一行，避免图上出现 99%/101%。
 */
export function toDistribution(counts: Readonly<Record<string, number>>): DistributionRow[] {
  const entries = Object.entries(counts).filter(([, value]) => value > 0);
  const total = entries.reduce((sum, [, value]) => sum + value, 0);
  if (total === 0) return [];

  const rows = entries
    .map(([label, value]) => ({
      label,
      value,
      percent: Math.round((value / total) * 100),
    }))
    .sort((a, b) => b.value - a.value);

  const drift = 100 - rows.reduce((sum, row) => sum + row.percent, 0);
  const head = rows[0];
  if (drift !== 0 && head) head.percent += drift;

  return rows;
}

/**
 * 视角决定哪些 KPI 与卡片出现。
 * 这里的 key 直接对应 UI 组件，避免在 JSX 里散落 `if (view === ...)`。
 */
/** KPI 键。与 `ViewConfig.kpis` 共用同一份字面量联合，避免两处漂移。 */
export type PanelKey = "projects" | "tasks" | "reviews" | "blocked" | "clarify" | "accept";

/**
 * 待办分类。与数据库里真实存在的信号一一对应：
 * task=指派给我的任务、review=待审查任务、alert=失败发布、
 * clarify=待澄清需求、accept=待验收产物。
 */
export type TodoKind = "task" | "review" | "alert" | "clarify" | "accept";

export interface ViewConfig {
  kpis: readonly PanelKey[];
  todoTabs: readonly TodoKind[];
  charts: readonly ("output" | "distribution" | "prototype")[];
}

export const VIEW_CONFIG: Readonly<Record<DashboardView, ViewConfig>> = {
  pm: {
    kpis: ["projects", "clarify", "accept", "tasks"],
    todoTabs: ["clarify", "accept"],
    charts: ["output", "prototype"],
  },
  dev: {
    kpis: ["tasks", "reviews", "projects", "blocked"],
    todoTabs: ["task", "review", "alert"],
    charts: ["output", "distribution"],
  },
  member: {
    kpis: ["tasks", "accept", "projects", "reviews"],
    todoTabs: ["task", "review", "alert"],
    charts: ["output", "distribution"],
  },
};
