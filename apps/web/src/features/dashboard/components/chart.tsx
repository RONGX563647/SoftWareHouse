"use client";

import { useEffect, useRef } from "react";
import type { EChartsOption } from "echarts";

/**
 * 轻量 ECharts 容器。
 *
 * 只 import `echarts/core` 并按需注册图表与组件，而不是 `import * as echarts`：
 * 全量包约 1MB，按需注册后只带柱状图相关代码。
 *
 * 用 ResizeObserver 而不是监听 window resize：侧边栏折叠、抽屉展开这类
 * 容器尺寸变化不会触发 window resize，只监听 window 会导致图表被拉伸变形。
 */
export function Chart({ option, height = 180 }: { option: EChartsOption; height?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<{
    setOption: (o: EChartsOption) => void;
    resize: () => void;
    dispose: () => void;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | null = null;

    void (async () => {
      const [{ init, use }, { BarChart }, { GridComponent, TooltipComponent }] = await Promise.all([
        import("echarts/core"),
        import("echarts/charts"),
        import("echarts/components"),
      ]);

      if (cancelled || !containerRef.current) return;

      use([BarChart, GridComponent, TooltipComponent]);
      const chart = init(containerRef.current, undefined, { renderer: "svg" });
      chart.setOption(option);
      chartRef.current = chart;

      observer = new ResizeObserver(() => chart.resize());
      observer.observe(containerRef.current);
    })();

    return () => {
      cancelled = true;
      observer?.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
    // 只在挂载时初始化一次：option 由父组件每次渲染新建，把它放进依赖
    // 会导致图表反复 dispose/init。数据变化由下面的 effect 单独 setOption。
  }, []);

  useEffect(() => {
    chartRef.current?.setOption(option);
  }, [option]);

  return <div ref={containerRef} style={{ height }} className="w-full" role="img" />;
}
