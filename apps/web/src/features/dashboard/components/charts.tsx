"use client";

import type { EChartsOption } from "echarts";
import dynamic from "next/dynamic";
import type { DayBucket, DistributionRow } from "../metrics";

/**
 * 图表统一走这里，`ssr: false` 保证 echarts 不进服务端包也不进首屏 chunk。
 * 骨架高度与真实图表一致，避免加载完成后布局跳动。
 */
const Chart = dynamic(() => import("./chart").then((m) => m.Chart), {
  ssr: false,
  loading: () => <div className="h-[180px] w-full animate-pulse rounded-md bg-muted/60" />,
});

const AXIS_LABEL = { color: "#6b7280", fontSize: 11 };

/** 近 7 天产出趋势：柱状图，今天高亮。 */
export function OutputTrend({ buckets }: { buckets: DayBucket[] }) {
  const option: EChartsOption = {
    grid: { left: 4, right: 8, top: 12, bottom: 4, containLabel: true },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: {
      type: "category",
      data: buckets.map((b) => b.label),
      axisLine: { lineStyle: { color: "#e5e7eb" } },
      axisTick: { show: false },
      axisLabel: AXIS_LABEL,
    },
    yAxis: { type: "value", show: false },
    series: [
      {
        type: "bar",
        barWidth: "52%",
        data: buckets.map((b, i) => ({
          value: b.value,
          itemStyle: {
            color: i === buckets.length - 1 ? "#2563eb" : "#cbd5e1",
            borderRadius: [3, 3, 0, 0],
          },
        })),
      },
    ],
  };

  return <Chart option={option} />;
}

/** 任务构成：横向条形图 + 百分比。 */
export function TaskDistribution({ rows }: { rows: DistributionRow[] }) {
  const option: EChartsOption = {
    grid: { left: 4, right: 44, top: 4, bottom: 4, containLabel: true },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: { type: "value", show: false, max: "dataMax" },
    yAxis: {
      type: "category",
      inverse: true,
      data: rows.map((r) => r.label),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...AXIS_LABEL, fontSize: 12 },
    },
    series: [
      {
        type: "bar",
        barWidth: 6,
        data: rows.map((r) => r.value),
        itemStyle: { color: "#94a3b8", borderRadius: 3 },
        label: {
          show: true,
          position: "right",
          color: "#6b7280",
          fontSize: 11,
          // percent 已在 toDistribution 里配平为总和 100，直接下标取用。
          formatter: (params: { dataIndex: number }) => `${rows[params.dataIndex]?.percent ?? 0}%`,
        },
      },
    ],
  };

  return <Chart option={option} height={rows.length * 26 + 8} />;
}
