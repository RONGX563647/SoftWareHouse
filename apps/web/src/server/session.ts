import { db } from "@softfactory/db";
import {
  can,
  canOrg,
  type Action,
  type Actor,
  type OrgAction,
  type OrgRole,
  type ProjectRole,
  type Resource,
} from "@softfactory/core";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { sanitizeReturnTo } from "./redirect";

export interface SessionUser {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  tenantId: string | null;
  orgRole: OrgRole;
  department: string | null;
  tokenVersion: number;
}

interface SessionUserRow {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  tenantId: string | null;
  department: string | null;
  status: string;
  deletedAt: Date | null;
  tokenVersion: number;
  memberships: { orgId: string; role: string }[];
}

function toOrgRole(value: unknown): OrgRole {
  return value === "owner" || value === "admin" ? value : "member";
}

/** 禁用、软删除或 tokenVersion 被提升的账号一律视为会话无效。 */
function toSessionUser(row: SessionUserRow, sessionOrgRole: unknown): SessionUser | null {
  if (row.deletedAt || row.status !== "active") return null;

  const membership = row.memberships[0];
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    image: row.image,
    tenantId: row.tenantId ?? membership?.orgId ?? null,
    orgRole: membership ? toOrgRole(membership.role.toLowerCase()) : toOrgRole(sessionOrgRole),
    department: row.department,
    tokenVersion: row.tokenVersion,
  };
}

async function loadUser(id: string): Promise<SessionUserRow | null> {
  return db.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      tenantId: true,
      department: true,
      status: true,
      deletedAt: true,
      tokenVersion: true,
      memberships: { select: { orgId: true, role: true }, take: 1 },
    },
  });
}

/**
 * 读取并校验当前会话：
 * - 无会话 → null
 * - 用户被禁用/删除，或 tokenVersion 被提升 → 视为会话失效
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;

  const row = await loadUser(id);
  if (!row) return null;
  if (row.tokenVersion !== (session?.user?.tokenVersion ?? 0)) return null;

  return toSessionUser(row, session?.user?.orgRole);
});

async function resolveReturnTo(explicit?: string): Promise<string | null> {
  if (explicit) return sanitizeReturnTo(explicit);
  const headerList = await headers();
  const current = headerList.get("x-pathname");
  return current ? sanitizeReturnTo(current) : null;
}

/**
 * 需要登录的页面/动作使用；未登录跳转登录页并带上 returnTo。
 * returnTo 优先取调用方显式传入值，其次取 `proxy.ts` 透传的 x-pathname。
 */
export async function requireUser(returnTo?: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    const safe = await resolveReturnTo(returnTo);
    redirect(safe ? `/login?returnTo=${encodeURIComponent(safe)}` : "/login");
  }
  return user;
}

/** 组装权限判定所需的 Actor（含项目角色），按需查库。 */
export async function resolveActor(user: SessionUser, projectId?: string): Promise<Actor> {
  const projectRoles: Record<string, ProjectRole> = {};

  if (projectId) {
    const membership = await db.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
      select: { role: true },
    });
    if (membership) {
      projectRoles[projectId] = membership.role.toLowerCase() as ProjectRole;
    }
  }

  return { id: user.id, orgRole: user.orgRole, projectRoles };
}

export async function canUser(
  user: SessionUser,
  action: Action,
  resource: Resource = {},
): Promise<boolean> {
  const actor = await resolveActor(user, resource.projectId);
  return can(actor, action, resource);
}

/**
 * 组织级权限校验失败按 404 处理（技术文档 06 §6.1：不泄露资源存在性）。
 */
export async function requireOrgAction(user: SessionUser, action: OrgAction): Promise<void> {
  if (!canOrg(user.orgRole, action)) notFound();
}
