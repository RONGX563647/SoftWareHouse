import { describe, expect, it } from "vitest";
import {
  DASHBOARD_VIEWS,
  deriveView,
  normalizeRole,
  parseView,
} from "../../../src/features/dashboard/view";

describe("normalizeRole", () => {
  it("把 Prisma 的大写枚举转成 core 的小写角色", () => {
    expect(normalizeRole("OWNER")).toBe("owner");
    expect(normalizeRole("PM")).toBe("pm");
    expect(normalizeRole("DEV")).toBe("dev");
    expect(normalizeRole("QA")).toBe("qa");
    expect(normalizeRole("VIEWER")).toBe("viewer");
  });

  it("已经是小写时保持不变", () => {
    expect(normalizeRole("dev")).toBe("dev");
  });

  it("空值与未知角色返回 null 而不是猜一个默认值", () => {
    expect(normalizeRole(null)).toBeNull();
    expect(normalizeRole(undefined)).toBeNull();
    expect(normalizeRole("")).toBeNull();
    expect(normalizeRole("CONTRACTOR")).toBeNull();
  });
});

describe("deriveView", () => {
  it("没有项目角色时不硬塞视角", () => {
    expect(deriveView([])).toBeNull();
    expect(deriveView([null, undefined])).toBeNull();
    expect(deriveView(["CONTRACTOR"])).toBeNull();
  });

  it("PM 映射到产品视角", () => {
    expect(deriveView(["PM"])).toBe("pm");
  });

  it("OWNER 也映射到产品视角（负责人关心的是交付节奏）", () => {
    expect(deriveView(["OWNER"])).toBe("pm");
  });

  it("DEV 映射到开发视角", () => {
    expect(deriveView(["DEV"])).toBe("dev");
  });

  it("QA 与 VIEWER 归入成员视角", () => {
    expect(deriveView(["QA"])).toBe("member");
    expect(deriveView(["VIEWER"])).toBe("member");
    expect(deriveView(["QA", "VIEWER"])).toBe("member");
  });

  it("多角色时 PM 优先于 DEV", () => {
    expect(deriveView(["DEV", "PM"])).toBe("pm");
    expect(deriveView(["VIEWER", "DEV"])).toBe("dev");
    expect(deriveView(["VIEWER", "DEV", "PM"])).toBe("pm");
  });

  it("大小写混写也能正确推导", () => {
    expect(deriveView(["pm"])).toBe("pm");
    expect(deriveView(["Dev"])).toBe("dev");
  });
});

describe("parseView", () => {
  it("接受三个合法视角", () => {
    for (const view of DASHBOARD_VIEWS) {
      expect(parseView(view, null)).toBe(view);
    }
  });

  it("非法值回退到推导结果", () => {
    expect(parseView("admin", "dev")).toBe("dev");
    expect(parseView("", "pm")).toBe("pm");
    expect(parseView(undefined, "member")).toBe("member");
  });

  it("数组只取第一个元素（重复 query 参数）", () => {
    expect(parseView(["pm", "dev"], null)).toBe("pm");
    expect(parseView(["bogus", "dev"], "member")).toBe("member");
  });

  it("无回退值时返回 null，由页面决定展示空态", () => {
    expect(parseView("bogus", null)).toBeNull();
  });
});
