import type { ProjectRole } from "@softfactory/core";

/**
 * 工作台三种视角。原型上是右上角的手动切换；这里由**项目角色推导**默认视角，
 * 用户仍可在页面上切换（视角只影响展示哪些汇总，不放大任何权限）。
 *
 * 推导规则（取用户在全部项目里出现过的最高优先级角色）：
 *   PM / OWNER    → pm      产品视角：需求澄清、产物验收、交付进度
 *   DEV           → dev     开发视角：我的任务、代码审查、流水线
 *   QA / VIEWER   → member  成员视角：待我验收、参与的流水线
 *
 * 为什么 PM 优先于 DEV：PM 关心的是需求与验收节奏，开发者看的是任务与流水线。
 * 一个人同时有两个角色时，先给他能"推动流程"的那个视角。
 */
export const DASHBOARD_VIEWS = ["pm", "dev", "member"] as const;
export type DashboardView = (typeof DASHBOARD_VIEWS)[number];

export const DASHBOARD_VIEW_LABELS: Readonly<Record<DashboardView, string>> = {
  pm: "产品",
  dev: "开发者",
  member: "成员",
};

/**
 * 把 Prisma 的大写枚举（OWNER/PM/DEV/QA/VIEWER）归一成 `@softfactory/core` 的
 * 小写 `ProjectRole`。core 是小写、数据库是大写，这个转换只做一次，
 * 其余代码统一用 core 的类型。
 */
export function normalizeRole(role: string | null | undefined): ProjectRole | null {
  if (!role) return null;
  const lower = role.toLowerCase();
  if (
    lower === "owner" ||
    lower === "pm" ||
    lower === "dev" ||
    lower === "qa" ||
    lower === "viewer"
  ) {
    return lower;
  }
  return null;
}

/**
 * 由用户参与的项目角色推导视角。
 * 没有任何项目角色时返回 `null`，调用方应展示"未加入项目"的空态，
 * 而不是硬塞一个视角让页面看起来有数据。
 */
export function deriveView(roles: readonly (string | null | undefined)[]): DashboardView | null {
  const normalized = roles.map(normalizeRole).filter((r): r is ProjectRole => r !== null);
  if (normalized.length === 0) return null;

  if (normalized.includes("pm") || normalized.includes("owner")) return "pm";
  if (normalized.includes("dev")) return "dev";
  return "member";
}

/** 解析 URL 里的视角；非法值一律回退到推导结果。 */
export function parseView(
  value: string | string[] | undefined,
  fallback: DashboardView | null,
): DashboardView | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw && (DASHBOARD_VIEWS as readonly string[]).includes(raw)) return raw as DashboardView;
  return fallback;
}
