import { describe, expect, it } from "vitest";
import { buildKpis, type KpiSource } from "../../../src/features/dashboard/kpi";

const base: KpiSource = {
  projectCount: 5,
  todayCount: 12,
  yesterdayCount: 10,
  delta: 20,
  pendingReviews: 3,
  blocked: 1,
  clarifyCount: 2,
  acceptCount: 4,
};

describe("buildKpis", () => {
  it("增长时给出正向文案与绿色调", () => {
    const kpis = buildKpis(base);
    expect(kpis.tasks.value).toBe(12);
    expect(kpis.tasks.delta).toBe("较昨日 +20%，昨日 10 个");
    expect(kpis.tasks.tone).toBe("good");
  });

  it("下降时标记为需要关注", () => {
    const kpis = buildKpis({ ...base, delta: -17, todayCount: 5, yesterdayCount: 6 });
    expect(kpis.tasks.delta).toBe("较昨日 -17%，昨日 6 个");
    expect(kpis.tasks.tone).toBe("warn");
  });

  it("昨日无数据时不显示百分比", () => {
    const kpis = buildKpis({ ...base, delta: null, yesterdayCount: 0 });
    expect(kpis.tasks.delta).toBe("昨日无完成");
    expect(kpis.tasks.tone).toBe("neutral");
  });

  it("阻塞项为 0 时显示正向提示而不是空白", () => {
    const kpis = buildKpis({ ...base, blocked: 0 });
    expect(kpis.blocked.value).toBe(0);
    expect(kpis.blocked.delta).toBe("无阻塞");
    expect(kpis.blocked.tone).toBe("good");
  });

  it("有阻塞项时标记为危险色", () => {
    const kpis = buildKpis({ ...base, blocked: 2 });
    expect(kpis.blocked.tone).toBe("bad");
    expect(kpis.blocked.delta).toBe("需人工介入");
  });

  it("待审查清空后不再提示等待", () => {
    const kpis = buildKpis({ ...base, pendingReviews: 0 });
    expect(kpis.reviews.delta).toBe("已清空");
    expect(kpis.reviews.tone).toBe("good");
  });

  it("六个 KPI 都有文案且数值与输入一致", () => {
    const kpis = buildKpis(base);
    expect(kpis.projects.value).toBe(5);
    expect(kpis.clarify.value).toBe(2);
    expect(kpis.accept.value).toBe(4);
    expect(kpis.reviews.value).toBe(3);
    for (const key of ["projects", "tasks", "reviews", "blocked", "clarify", "accept"] as const) {
      expect(kpis[key].label.length).toBeGreaterThan(0);
    }
  });
});
