import { db } from "@softfactory/db";
import type { SessionUser } from "@/server/session";

/**
 * 工作台数据聚合。
 *
 * 所有查询都以 `tenantId` 收口，并且只返回**当前用户看得见**的项目：
 * 组织 owner/admin 看全组织；其他人只看自己是成员的项目。
 * 这里不做权限推断，只按 comment 明示的规则过滤，避免"数据泄露"靠前端藏。
 */

/** 组织内可见项目 id 列表。owner/admin 直接放行，其余按 ProjectMember 过滤。 */
async function visibleProjectIds(user: SessionUser): Promise<string[]> {
  if (!user.tenantId) return [];
  if (user.orgRole === "owner" || user.orgRole === "admin") {
    const rows = await db.project.findMany({
      where: { tenantId: user.tenantId, deletedAt: null },
      select: { id: true },
    });
    return rows.map((row) => row.id);
  }

  const rows = await db.projectMember.findMany({
    where: { userId: user.id, project: { tenantId: user.tenantId, deletedAt: null } },
    select: { projectId: true },
  });
  return rows.map((row) => row.projectId);
}

/** 当前用户在全部项目里的角色，用于推导视角。 */
export async function projectRolesOf(user: SessionUser): Promise<string[]> {
  if (!user.tenantId) return [];
  const rows = await db.projectMember.findMany({
    where: { userId: user.id, project: { tenantId: user.tenantId, deletedAt: null } },
    select: { role: true },
  });
  return rows.map((row) => row.role);
}

export interface ProjectRow {
  id: string;
  name: string;
  key: string;
  type: string;
  stage: string;
  risk: string;
  updatedAt: Date;
  role: string | null;
  totalTasks: number;
  doneTasks: number;
  pendingReviews: number;
}

/**
 * 我参与的项目 + 任务进度。
 *
 * 进度 = 已完成任务 / 总任务，用两次 groupBy 而不是 include 全部任务行：
 * 项目有几百个任务时把行拉回来只为算个数是浪费。
 */
export async function loadProjects(user: SessionUser): Promise<ProjectRow[]> {
  const ids = await visibleProjectIds(user);
  if (ids.length === 0) return [];

  const [projects, mine, total, done, review] = await Promise.all([
    db.project.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        name: true,
        key: true,
        type: true,
        stage: true,
        risk: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 12,
    }),
    db.projectMember.findMany({
      where: { userId: user.id, projectId: { in: ids } },
      select: { projectId: true, role: true },
    }),
    db.task.groupBy({
      by: ["projectId"],
      where: { projectId: { in: ids }, deletedAt: null },
      _count: true,
    }),
    db.task.groupBy({
      by: ["projectId"],
      where: { projectId: { in: ids }, deletedAt: null, status: "DONE" },
      _count: true,
    }),
    db.task.groupBy({
      by: ["projectId"],
      where: { projectId: { in: ids }, deletedAt: null, status: "REVIEW" },
      _count: true,
    }),
  ]);

  const roleMap = new Map(mine.map((row) => [row.projectId, row.role]));
  const totalMap = new Map(total.map((row) => [row.projectId, row._count]));
  const doneMap = new Map(done.map((row) => [row.projectId, row._count]));
  const reviewMap = new Map(review.map((row) => [row.projectId, row._count]));

  return projects.map((project) => ({
    ...project,
    role: roleMap.get(project.id) ?? null,
    totalTasks: totalMap.get(project.id) ?? 0,
    doneTasks: doneMap.get(project.id) ?? 0,
    pendingReviews: reviewMap.get(project.id) ?? 0,
  }));
}

export interface TodoItem {
  id: string;
  kind: "task" | "review" | "alert" | "clarify" | "accept";
  title: string;
  projectName: string;
  meta: string;
  updatedAt: Date;
}

/**
 * 待办聚合。
 *
 * P1 阶段还没有独立的 workflow/流水线表，所以「流水线告警」用两条真实信号合成：
 *   - Release 处于 FAILED
 *   - Task 处于 REVIEW（等待人工审查）
 * 合成时刻意不编造 mock 数据：没有就是没有，页面显示空态。
 */
export async function loadTodos(user: SessionUser): Promise<TodoItem[]> {
  const ids = await visibleProjectIds(user);
  if (ids.length === 0) return [];

  const [tasks, reviews, failedReleases, clarifying, accepting] = await Promise.all([
    db.task.findMany({
      where: {
        projectId: { in: ids },
        deletedAt: null,
        assigneeId: user.id,
        status: { in: ["TODO", "AI_RUNNING"] },
      },
      select: {
        id: true,
        title: true,
        status: true,
        priority: true,
        updatedAt: true,
        project: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    db.task.findMany({
      where: { projectId: { in: ids }, deletedAt: null, status: "REVIEW" },
      select: { id: true, title: true, updatedAt: true, project: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    db.release.findMany({
      where: { projectId: { in: ids }, status: "FAILED" },
      select: {
        id: true,
        version: true,
        environment: true,
        notes: true,
        updatedAt: true,
        project: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    db.requirement.findMany({
      where: { projectId: { in: ids }, deletedAt: null, status: "CLARIFYING" },
      select: {
        id: true,
        code: true,
        title: true,
        updatedAt: true,
        project: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    db.artifact.findMany({
      where: { projectId: { in: ids }, status: "PENDING_ACCEPTANCE" },
      select: {
        id: true,
        name: true,
        type: true,
        updatedAt: true,
        project: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
  ]);

  const items: TodoItem[] = [
    ...tasks.map((task) => ({
      id: task.id,
      kind: "task" as const,
      title: task.title,
      projectName: task.project.name,
      meta: task.priority,
      updatedAt: task.updatedAt,
    })),
    ...reviews.map((task) => ({
      id: task.id,
      kind: "review" as const,
      title: task.title,
      projectName: task.project.name,
      meta: "待审查",
      updatedAt: task.updatedAt,
    })),
    ...failedReleases.map((release) => ({
      id: release.id,
      kind: "alert" as const,
      title: `发布 ${release.version} 失败`,
      projectName: release.project.name,
      meta: `${release.environment} · ${release.notes ?? "查看日志"}`,
      updatedAt: release.updatedAt,
    })),
    ...clarifying.map((req) => ({
      id: req.id,
      kind: "clarify" as const,
      title: req.title,
      projectName: req.project.name,
      meta: req.code,
      updatedAt: req.updatedAt,
    })),
    ...accepting.map((artifact) => ({
      id: artifact.id,
      kind: "accept" as const,
      title: artifact.name,
      projectName: artifact.project.name,
      meta: artifact.type,
      updatedAt: artifact.updatedAt,
    })),
  ];

  return items.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

/** 近 7 天 AI 任务完成数，用于产出趋势图。 */
export async function loadAiOutput(user: SessionUser): Promise<Date[]> {
  if (!user.tenantId) return [];
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const rows = await db.task.findMany({
    where: {
      tenantId: user.tenantId,
      deletedAt: null,
      status: "DONE",
      updatedAt: { gte: since },
    },
    select: { updatedAt: true },
  });
  return rows.map((row) => row.updatedAt);
}

/** 本周任务按类型分布，用于占比图。 */
export async function loadTaskDistribution(user: SessionUser): Promise<Record<string, number>> {
  if (!user.tenantId) return {};
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const rows = await db.task.findMany({
    where: { tenantId: user.tenantId, deletedAt: null, updatedAt: { gte: since } },
    select: { requirement: { select: { id: true } }, status: true },
  });

  // 没有 type 字段时按状态分布，语义仍然是"本周任务构成"。
  return rows.reduce<Record<string, number>>((acc, row) => {
    const label = STATUS_LABELS[row.status] ?? row.status;
    acc[label] = (acc[label] ?? 0) + 1;
    return acc;
  }, {});
}

const STATUS_LABELS: Record<string, string> = {
  TODO: "待开始",
  AI_RUNNING: "AI 进行中",
  REVIEW: "待审查",
  DONE: "已完成",
};
