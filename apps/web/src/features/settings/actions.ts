"use server";

import { db } from "@softfactory/db";
import { canOrg, type OrgAction, type OrgRole } from "@softfactory/core";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { AUDIT_ACTIONS, recordAudit } from "@/server/audit";
import { validatePasswordStrength } from "@/server/password";
import {
  MemberOperationError,
  inviteMember,
  removeMember,
  resetMemberPassword,
  setMemberStatus,
  updateMemberRole,
} from "@/server/org-members";
import { getSessionUser } from "@/server/session";

export interface ActionResult {
  ok: boolean;
  message?: string;
}

const ORG_ROLES: OrgRole[] = ["owner", "admin", "member"];

async function requestMeta() {
  const headerList = await headers();
  return {
    ip: headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? headerList.get("x-real-ip"),
    userAgent: headerList.get("user-agent"),
  };
}

const ORG_ACTION_MESSAGES: Record<OrgAction, string> = {
  "org:view_member": "没有查看成员的权限",
  "org:manage_member": "没有成员管理权限",
  "org:manage_role": "没有角色配置权限",
  "org:view_audit": "没有审计查看权限",
  "org:manage_settings": "没有组织设置权限",
};

/**
 * 组织级写操作的统一守卫。
 *
 * 按具体动作校验，不统一用 `org:manage_member`：否则 `org:manage_role`
 * 会成为矩阵里的装饰项——UI 显示有这项权限，但实际上没有任何检查用它。
 */
async function requireManager(action: OrgAction = "org:manage_member"): Promise<
  { ok: true; userId: string; tenantId: string } | { ok: false; result: ActionResult }
> {
  const user = await getSessionUser();
  if (!user) return { ok: false, result: { ok: false, message: "登录已过期，请重新登录" } };
  if (!user.tenantId) return { ok: false, result: { ok: false, message: "当前账号未绑定组织" } };
  if (!canOrg(user.orgRole, action)) {
    return { ok: false, result: { ok: false, message: ORG_ACTION_MESSAGES[action] } };
  }
  return { ok: true, userId: user.id, tenantId: user.tenantId };
}

function toResult(error: unknown): ActionResult {
  if (error instanceof MemberOperationError) return { ok: false, message: error.message };
  console.error("[org] member action failed", error);
  return { ok: false, message: "操作失败，请稍后重试" };
}

export async function inviteMemberAction(formData: FormData): Promise<ActionResult> {
  const guard = await requireManager();
  if (!guard.ok) return guard.result;

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const orgRoleRaw = String(formData.get("orgRole") ?? "member");
  const department = String(formData.get("department") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!ORG_ROLES.includes(orgRoleRaw as OrgRole)) {
    return { ok: false, message: "请选择有效的角色" };
  }
  const strengthError = validatePasswordStrength(password);
  if (strengthError) return { ok: false, message: strengthError };

  try {
    const { id } = await inviteMember(guard.tenantId, guard.userId, {
      name,
      email,
      orgRole: orgRoleRaw as OrgRole,
      department,
      password,
    });
    const meta = await requestMeta();
    await recordAudit({
      tenantId: guard.tenantId,
      actorId: guard.userId,
      action: AUDIT_ACTIONS.inviteMember,
      resourceType: "user",
      resourceId: id,
      after: { email, orgRole: orgRoleRaw, department },
      ...meta,
    });
    revalidatePath("/settings");
    return { ok: true, message: "成员已创建" };
  } catch (error) {
    return toResult(error);
  }
}

export async function updateMemberRoleAction(formData: FormData): Promise<ActionResult> {
  // 改角色属于权限配置，而不是普通成员管理
  const guard = await requireManager("org:manage_role");
  if (!guard.ok) return guard.result;

  const userId = String(formData.get("userId") ?? "");
  const orgRoleRaw = String(formData.get("orgRole") ?? "");
  if (!ORG_ROLES.includes(orgRoleRaw as OrgRole)) {
    return { ok: false, message: "请选择有效的角色" };
  }

  try {
    await updateMemberRole(guard.tenantId, guard.userId, userId, orgRoleRaw as OrgRole);
    const meta = await requestMeta();
    await recordAudit({
      tenantId: guard.tenantId,
      actorId: guard.userId,
      action: AUDIT_ACTIONS.updateMemberRole,
      resourceType: "user",
      resourceId: userId,
      after: { orgRole: orgRoleRaw },
      ...meta,
    });
    revalidatePath("/settings");
    return { ok: true, message: "角色已更新" };
  } catch (error) {
    return toResult(error);
  }
}

export async function setMemberStatusAction(formData: FormData): Promise<ActionResult> {
  const guard = await requireManager();
  if (!guard.ok) return guard.result;

  const userId = String(formData.get("userId") ?? "");
  const nextStatus = String(formData.get("status") ?? "");
  if (nextStatus !== "active" && nextStatus !== "disabled") {
    return { ok: false, message: "无效的状态" };
  }

  try {
    await setMemberStatus(guard.tenantId, guard.userId, userId, nextStatus);
    const meta = await requestMeta();
    await recordAudit({
      tenantId: guard.tenantId,
      actorId: guard.userId,
      action: nextStatus === "active" ? AUDIT_ACTIONS.enableMember : AUDIT_ACTIONS.disableMember,
      resourceType: "user",
      resourceId: userId,
      after: { status: nextStatus },
      ...meta,
    });
    revalidatePath("/settings");
    return { ok: true, message: nextStatus === "active" ? "账号已启用" : "账号已禁用" };
  } catch (error) {
    return toResult(error);
  }
}

export async function removeMemberAction(formData: FormData): Promise<ActionResult> {
  const guard = await requireManager();
  if (!guard.ok) return guard.result;

  const userId = String(formData.get("userId") ?? "");
  try {
    await removeMember(guard.tenantId, guard.userId, userId);
    const meta = await requestMeta();
    await recordAudit({
      tenantId: guard.tenantId,
      actorId: guard.userId,
      action: AUDIT_ACTIONS.removeMember,
      resourceType: "user",
      resourceId: userId,
      ...meta,
    });
    revalidatePath("/settings");
    return { ok: true, message: "成员已移除" };
  } catch (error) {
    return toResult(error);
  }
}

export async function resetMemberPasswordAction(formData: FormData): Promise<ActionResult> {
  // 重置密码等同于接管账号（会造成登录身份变更），归入角色配置权限
  const guard = await requireManager("org:manage_role");
  if (!guard.ok) return guard.result;

  const userId = String(formData.get("userId") ?? "");
  const password = String(formData.get("password") ?? "");

  try {
    await resetMemberPassword(guard.tenantId, guard.userId, userId, password);
    const meta = await requestMeta();
    await recordAudit({
      tenantId: guard.tenantId,
      actorId: guard.userId,
      action: AUDIT_ACTIONS.resetPassword,
      resourceType: "user",
      resourceId: userId,
      ...meta,
    });
    revalidatePath("/settings");
    return { ok: true, message: "密码已重置，该成员的旧会话已失效" };
  } catch (error) {
    return toResult(error);
  }
}

/** 请求密码重置指引：不暴露账号是否存在（需求文档 §4）。 */
export async function requestPasswordResetAction(formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim();
  const meta = await requestMeta();

  const user = email
    ? await db.user.findUnique({
        where: { email: email.toLowerCase() },
        select: { id: true, tenantId: true },
      })
    : null;

  await recordAudit({
    tenantId: user?.tenantId ?? null,
    actorId: user?.id ?? null,
    action: AUDIT_ACTIONS.forgotPasswordRequest,
    resourceType: "auth",
    resourceId: email.slice(0, 254) || null,
    ...meta,
  });

  return { ok: true, message: "如果账号存在，已发送重置指引" };
}

export async function signOutAuditAction(): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const meta = await requestMeta();
  await recordAudit({
    tenantId: user.tenantId,
    actorId: user.id,
    action: AUDIT_ACTIONS.logout,
    resourceType: "auth",
    resourceId: user.id,
    ...meta,
  });
}
