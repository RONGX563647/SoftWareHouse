import { db } from "@softfactory/db";

export interface AuditEntry {
  id: string;
  action: string;
  actorId: string | null;
  actorName: string | null;
  resourceType: string;
  resourceId: string | null;
  ip: string | null;
  createdAt: Date;
  after: unknown;
}

export interface AuditQuery {
  action?: string;
  actorId?: string;
  limit?: number;
}

export async function listAuditLogs(
  tenantId: string,
  query: AuditQuery = {},
): Promise<AuditEntry[]> {
  const rows = await db.auditLog.findMany({
    where: {
      tenantId,
      ...(query.action && query.action !== "all" ? { action: { startsWith: query.action } } : {}),
      ...(query.actorId ? { actorId: query.actorId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: Math.min(query.limit ?? 50, 200),
    select: {
      id: true,
      action: true,
      actorId: true,
      resourceType: true,
      resourceId: true,
      ip: true,
      createdAt: true,
      after: true,
    },
  });

  const actorIds = Array.from(
    new Set(rows.map((row) => row.actorId).filter((id): id is string => Boolean(id))),
  );

  const actors = actorIds.length
    ? await db.user.findMany({
        where: { id: { in: actorIds } },
        select: { id: true, name: true, email: true },
      })
    : [];

  const nameById = new Map(
    actors.map((actor) => [actor.id, actor.name ?? actor.email ?? actor.id]),
  );

  return rows.map((row) => ({
    ...row,
    actorName: row.actorId ? (nameById.get(row.actorId) ?? row.actorId) : "系统",
  }));
}

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  "auth.login.success": "登录成功",
  "auth.login.failure": "登录失败",
  "auth.login.locked": "登录被限流",
  "auth.logout": "退出登录",
  "auth.password.forgot": "请求密码重置",
  "org.member.invite": "邀请成员",
  "org.member.role.update": "修改成员角色",
  "org.member.disable": "禁用成员",
  "org.member.enable": "启用成员",
  "org.member.remove": "移除成员",
  "org.member.password.reset": "重置成员密码",
};

export function formatAuditAction(action: string): string {
  return AUDIT_ACTION_LABELS[action] ?? action;
}
