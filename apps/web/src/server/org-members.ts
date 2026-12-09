import { db, type OrgRole as DbOrgRole } from "@softfactory/db";
import { canAssignRole, canManageRole, type OrgRole } from "@softfactory/core";

export interface MemberView {
  id: string;
  name: string;
  email: string | null;
  department: string | null;
  orgRole: OrgRole;
  status: "active" | "disabled";
  lastLoginAt: Date | null;
  joinedAt: Date | null;
  isSelf: boolean;
  projectCount: number;
}

function toOrgRole(role: DbOrgRole): OrgRole {
  return role.toLowerCase() as OrgRole;
}

function toDbOrgRole(role: OrgRole): DbOrgRole {
  return role.toUpperCase() as DbOrgRole;
}

export interface MemberQuery {
  q?: string;
  role?: OrgRole | "all";
  status?: "active" | "disabled" | "all";
}

/** 单租户模式：组织由当前账号的 tenantId 解析（需求文档 §6.4）。 */
export async function listMembers(
  tenantId: string,
  currentUserId: string,
  query: MemberQuery = {},
): Promise<MemberView[]> {
  const users = await db.user.findMany({
    where: {
      tenantId,
      deletedAt: null,
      ...(query.status && query.status !== "all"
        ? { status: query.status === "active" ? "active" : "disabled" }
        : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: "insensitive" } },
              { email: { contains: query.q, mode: "insensitive" } },
              { department: { contains: query.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      department: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
      memberships: { select: { role: true, joinedAt: true }, take: 1 },
      _count: { select: { projectMemberships: true } },
    },
    orderBy: [{ createdAt: "asc" }],
    take: 200,
  });

  const members = users.map((user) => {
    const membership = user.memberships[0];
    return {
      id: user.id,
      name: user.name ?? user.email ?? "未命名成员",
      email: user.email,
      department: user.department,
      orgRole: membership ? toOrgRole(membership.role) : "member",
      status: user.status === "active" ? "active" : "disabled",
      lastLoginAt: user.lastLoginAt,
      joinedAt: membership?.joinedAt ?? null,
      isSelf: user.id === currentUserId,
      projectCount: user._count.projectMemberships,
    } satisfies MemberView;
  });

  return query.role && query.role !== "all"
    ? members.filter((member) => member.orgRole === query.role)
    : members;
}

export async function getMemberStats(tenantId: string): Promise<{
  total: number;
  active: number;
  disabled: number;
  byRole: Record<OrgRole, number>;
}> {
  const [total, active, grouped] = await Promise.all([
    db.user.count({ where: { tenantId, deletedAt: null } }),
    db.user.count({ where: { tenantId, deletedAt: null, status: "active" } }),
    db.orgMember.groupBy({
      by: ["role"],
      where: { orgId: tenantId, user: { deletedAt: null } },
      _count: { role: true },
    }),
  ]);

  const byRole: Record<OrgRole, number> = { owner: 0, admin: 0, member: 0 };
  for (const row of grouped) {
    byRole[toOrgRole(row.role)] = row._count.role;
  }

  return { total, active, disabled: total - active, byRole };
}

export class MemberOperationError extends Error {
  constructor(
    message: string,
    readonly code:
      | "last_owner"
      | "self_forbidden"
      | "not_found"
      | "duplicate_email"
      | "invalid_input"
      | "insufficient_rank",
  ) {
    super(message);
    this.name = "MemberOperationError";
  }
}

async function assertMember(tenantId: string, userId: string) {
  const user = await db.user.findFirst({
    where: { id: userId, tenantId, deletedAt: null },
    select: { id: true, email: true, name: true, status: true, tokenVersion: true },
  });
  if (!user) throw new MemberOperationError("成员不存在", "not_found");
  return user;
}

async function countOwners(tenantId: string): Promise<number> {
  return db.orgMember.count({ where: { orgId: tenantId, role: "OWNER" } });
}

/** 操作者的组织角色；不在组织内直接拒绝。 */
async function actorRole(tenantId: string, actorId: string): Promise<OrgRole> {
  const membership = await db.orgMember.findUnique({
    where: { orgId_userId: { orgId: tenantId, userId: actorId } },
    select: { role: true },
  });
  if (!membership) throw new MemberOperationError("成员不存在", "not_found");
  return toOrgRole(membership.role);
}

/**
 * 层级校验：只能操作严格低于自己的角色。
 *
 * `canOrg` 只回答“能否管理成员”，本函数回答“能管理哪些成员”。
 * 缺了这层，admin 就能降级 / 禁用 / 重置 owner 密码。
 */
async function assertCanManageTarget(
  tenantId: string,
  actorId: string,
  targetRole: OrgRole,
): Promise<void> {
  const role = await actorRole(tenantId, actorId);
  if (canManageRole(role, targetRole)) return;
  throw new MemberOperationError("不能管理同级或更高角色的成员", "insufficient_rank");
}

/** 层级校验：不得授予同级或更高的角色（防自我提权）。 */
async function assertCanAssignRole(
  tenantId: string,
  actorId: string,
  nextRole: OrgRole,
): Promise<void> {
  const role = await actorRole(tenantId, actorId);
  if (canAssignRole(role, nextRole)) return;
  throw new MemberOperationError("不能授予同级或更高的角色", "insufficient_rank");
}

/** 读取目标成员在当前组织内的角色；不是成员则报错。 */
async function requireMembershipRole(tenantId: string, userId: string): Promise<OrgRole> {
  const membership = await db.orgMember.findUnique({
    where: { orgId_userId: { orgId: tenantId, userId } },
    select: { role: true },
  });
  if (!membership) throw new MemberOperationError("成员不存在", "not_found");
  return toOrgRole(membership.role);
}

export async function inviteMember(
  tenantId: string,
  actorId: string,
  input: { name: string; email: string; orgRole: OrgRole; department?: string; password: string },
): Promise<{ id: string }> {
  const email = input.email.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new MemberOperationError("请输入有效的邮箱", "invalid_input");
  }

  // 层级：不能通过“新建成员”绕过授予限制（否则 admin 可造一个 owner 再登录）
  await assertCanAssignRole(tenantId, actorId, input.orgRole);

  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw new MemberOperationError("该邮箱已被使用", "duplicate_email");

  const { hashPassword } = await import("./password");
  const passwordHash = await hashPassword(input.password);

  const user = await db.user.create({
    data: {
      email,
      name: input.name.trim() || email,
      department: input.department?.trim() || null,
      tenantId,
      passwordHash,
      status: "active",
    },
    select: { id: true },
  });

  await db.orgMember.create({
    data: { orgId: tenantId, userId: user.id, role: toDbOrgRole(input.orgRole) },
  });

  return { id: user.id };
}

export async function updateMemberRole(
  tenantId: string,
  actorId: string,
  userId: string,
  orgRole: OrgRole,
): Promise<void> {
  const member = await assertMember(tenantId, userId);
  const currentRole = await requireMembershipRole(tenantId, member.id);

  // 层级：不能动同级/更高角色，也不能把自己或他人提升到同级/更高
  await assertCanManageTarget(tenantId, actorId, currentRole);
  await assertCanAssignRole(tenantId, actorId, orgRole);

  if (currentRole === "owner" && orgRole !== "owner" && (await countOwners(tenantId)) <= 1) {
    throw new MemberOperationError("至少保留一名所有者", "last_owner");
  }

  await db.orgMember.update({
    where: { orgId_userId: { orgId: tenantId, userId: member.id } },
    data: { role: toDbOrgRole(orgRole) },
  });

  // 角色变更后提升 tokenVersion，强制旧会话重新登录以刷新权限
  if (actorId !== member.id) {
    await db.user.update({
      where: { id: member.id },
      data: { tokenVersion: { increment: 1 } },
    });
  }
}

export async function setMemberStatus(
  tenantId: string,
  actorId: string,
  userId: string,
  status: "active" | "disabled",
): Promise<void> {
  const member = await assertMember(tenantId, userId);
  if (member.id === actorId && status === "disabled") {
    throw new MemberOperationError("不能禁用当前登录账号", "self_forbidden");
  }

  const currentRole = await requireMembershipRole(tenantId, member.id);
  await assertCanManageTarget(tenantId, actorId, currentRole);

  if (status === "disabled" && currentRole === "owner" && (await countOwners(tenantId)) <= 1) {
    throw new MemberOperationError("至少保留一名启用状态的所有者", "last_owner");
  }

  await db.user.update({
    where: { id: member.id },
    data: { status, tokenVersion: { increment: 1 } },
  });
}

export async function removeMember(
  tenantId: string,
  actorId: string,
  userId: string,
): Promise<void> {
  const member = await assertMember(tenantId, userId);
  if (member.id === actorId) {
    throw new MemberOperationError("不能移除当前登录账号", "self_forbidden");
  }

  const currentRole = await requireMembershipRole(tenantId, member.id);
  await assertCanManageTarget(tenantId, actorId, currentRole);

  if (currentRole === "owner" && (await countOwners(tenantId)) <= 1) {
    throw new MemberOperationError("至少保留一名所有者", "last_owner");
  }

  // 软删除 + 失效会话，保留审计与历史归属
  await db.$transaction([
    db.orgMember.deleteMany({ where: { orgId: tenantId, userId: member.id } }),
    db.projectMember.deleteMany({ where: { userId: member.id } }),
    db.user.update({
      where: { id: member.id },
      data: { deletedAt: new Date(), status: "disabled", tokenVersion: { increment: 1 } },
    }),
  ]);
}

export async function resetMemberPassword(
  tenantId: string,
  actorId: string,
  userId: string,
  newPassword: string,
): Promise<void> {
  const member = await assertMember(tenantId, userId);

  const currentRole = await requireMembershipRole(tenantId, member.id);
  await assertCanManageTarget(tenantId, actorId, currentRole);

  const { hashPassword, validatePasswordStrength } = await import("./password");
  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) throw new MemberOperationError(strengthError, "invalid_input");

  await db.user.update({
    where: { id: member.id },
    data: { passwordHash: await hashPassword(newPassword), tokenVersion: { increment: 1 } },
  });
}
