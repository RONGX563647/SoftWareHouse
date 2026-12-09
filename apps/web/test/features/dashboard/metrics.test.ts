import { describe, expect, it } from "vitest";
import {
  bucketByDay,
  changeRate,
  countSinceToday,
  toDistribution,
} from "../../../src/features/dashboard/metrics";

/** 固定"现在"，避免测试在跨零点或跨月时随机失败。 */
const NOW = new Date("2026-12-08T15:30:00");

/** 取第 i 个柱子的计数，索引越界时显式报错而不是静默返回 undefined。 */
function valueAt(buckets: { value: number }[], i: number): number {
  const bucket = buckets[i];
  if (!bucket) throw new Error(`bucket ${i} missing`);
  return bucket.value;
}

function at(daysAgo: number, hour = 10): Date {
  const date = new Date(NOW);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, 0, 0, 0);
  return date;
}

describe("bucketByDay", () => {
  it("返回指定天数并且按时间正序排列", () => {
    const buckets = bucketByDay([], 7, NOW);
    expect(buckets).toHaveLength(7);
    expect(buckets[0]?.label).toBe("12/02");
    expect(buckets[6]?.label).toBe("12/08");
  });

  it("把同一天的多个事件累加到同一柱", () => {
    const buckets = bucketByDay([at(1, 9), at(1, 11), at(1, 20)], 7, NOW);
    expect(valueAt(buckets, 5)).toBe(3);
  });

  it("窗口外的事件被忽略，不会溢出到首尾柱", () => {
    const buckets = bucketByDay([at(30), at(0)], 7, NOW);
    expect(valueAt(buckets, 6)).toBe(1);
    expect(buckets.reduce((sum, b) => sum + b.value, 0)).toBe(1);
  });

  it("今天 00:00 前后的事件分别落在最后一柱和倒数第二柱", () => {
    const todayEarly = new Date(NOW);
    todayEarly.setHours(0, 0, 1, 0);
    const yesterdayLate = new Date(NOW);
    yesterdayLate.setDate(todayEarly.getDate() - 1);
    yesterdayLate.setHours(23, 59, 0, 0);

    const buckets = bucketByDay([todayEarly, yesterdayLate], 7, NOW);
    expect(valueAt(buckets, 6)).toBe(1);
    expect(valueAt(buckets, 5)).toBe(1);
  });
});

describe("countSinceToday", () => {
  it("只统计今天 00:00 之后的事件", () => {
    expect(countSinceToday([at(0, 1), at(0, 14), at(1, 23)], NOW)).toBe(2);
  });

  it("空数组返回 0", () => {
    expect(countSinceToday([], NOW)).toBe(0);
  });
});

describe("changeRate", () => {
  it("正常计算环比并四舍五入", () => {
    expect(changeRate(6, 5)).toBe(20);
    expect(changeRate(5, 6)).toBe(-17);
    expect(changeRate(38, 34)).toBe(12);
  });

  it("上期为 0 时返回 null，避免除零和无意义的 +∞%", () => {
    expect(changeRate(5, 0)).toBeNull();
    expect(changeRate(0, 0)).toBeNull();
  });

  it("本期为 0 时给出 -100%", () => {
    expect(changeRate(0, 8)).toBe(-100);
  });
});

describe("toDistribution", () => {
  it("过滤掉 0 值，百分比之和恒为 100", () => {
    const rows = toDistribution({ 后端: 41, 前端: 32, 测试: 15, 文档: 12, 空: 0 });
    expect(rows).toHaveLength(4);
    expect(rows.reduce((sum, row) => sum + row.percent, 0)).toBe(100);
    expect(rows.find((row) => row.label === "空")).toBeUndefined();
  });

  it("三等分时余数补给最大项，总数仍是 100", () => {
    const rows = toDistribution({ a: 1, b: 1, c: 1 });
    expect(rows.reduce((sum, row) => sum + row.percent, 0)).toBe(100);
  });

  it("按数量降序排列", () => {
    const rows = toDistribution({ 少: 1, 多: 10, 中: 5 });
    expect(rows.map((row) => row.label)).toEqual(["多", "中", "少"]);
  });

  it("全为 0 或空对象返回空数组", () => {
    expect(toDistribution({})).toEqual([]);
    expect(toDistribution({ a: 0 })).toEqual([]);
  });
});
