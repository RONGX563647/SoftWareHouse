import type { PanelKey } from "./metrics";

export type KpiTone = "neutral" | "good" | "warn" | "bad";

export interface KpiDescriptor {
  label: string;
  value: number;
  delta?: string;
  tone: KpiTone;
}

export interface KpiSource {
  projectCount: number;
  todayCount: number;
  yesterdayCount: number;
  delta: number | null;
  pendingReviews: number;
  blocked: number;
  clarifyCount: number;
  acceptCount: number;
}

/**
 * KPI 文案与配色。抽成纯函数的目的：
 * 1. 页面组件只剩布局，复杂度门禁不会因为堆三元表达式报警。
 * 2. 阈值与文案能直接单测（例如"0 个阻塞项"必须显示正向色调）。
 */
export function buildKpis(source: KpiSource): Record<PanelKey, KpiDescriptor> {
  const { delta } = source;

  return {
    projects: {
      label: "我的项目",
      value: source.projectCount,
      tone: "neutral",
    },
    tasks: {
      label: "今日 AI 完成任务",
      value: source.todayCount,
      // 昨日为 0 时百分比没有意义，直接说"昨日无完成"，
      // 显示 +∞% 或 0% 都会让人误判趋势。
      delta:
        delta === null
          ? "昨日无完成"
          : `较昨日 ${delta >= 0 ? "+" : ""}${delta}%，昨日 ${source.yesterdayCount} 个`,
      tone: delta === null ? "neutral" : delta >= 0 ? "good" : "warn",
    },
    reviews: {
      label: "待我审核",
      value: source.pendingReviews,
      delta: source.pendingReviews > 0 ? "等待人工确认" : "已清空",
      tone: source.pendingReviews > 0 ? "warn" : "good",
    },
    blocked: {
      label: "阻塞项",
      value: source.blocked,
      delta: source.blocked > 0 ? "需人工介入" : "无阻塞",
      tone: source.blocked > 0 ? "bad" : "good",
    },
    clarify: {
      label: "待澄清需求",
      value: source.clarifyCount,
      delta: `${source.clarifyCount} 项等待回答`,
      tone: source.clarifyCount > 0 ? "warn" : "good",
    },
    accept: {
      label: "待验收产物",
      value: source.acceptCount,
      delta: `${source.acceptCount} 项待确认`,
      tone: "neutral",
    },
  };
}
