import { db, type ActorType } from "@softfactory/db";

export interface AuditEvent {
  tenantId?: string | null;
  actorId?: string | null;
  actorType?: ActorType;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
}

const MAX_IP = 64;
const MAX_USER_AGENT = 512;
const MAX_REQUEST_ID = 128;

function clip(value: string | null | undefined, max: number): string | null {
  return value ? value.slice(0, max) : null;
}

function resolveActorType(event: AuditEvent): ActorType {
  if (event.actorType) return event.actorType;
  return event.actorId ? "USER" : "SYSTEM";
}

/**
 * 写审计日志。审计失败不能影响主流程，只记录到 stderr。
 * 严禁把密码、令牌、完整会话写入 before/after。
 */
export async function recordAudit(event: AuditEvent): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        tenantId: event.tenantId ?? null,
        actorId: event.actorId ?? null,
        actorType: resolveActorType(event),
        action: event.action,
        resourceType: event.resourceType,
        resourceId: event.resourceId ?? null,
        before: (event.before ?? null) as never,
        after: (event.after ?? null) as never,
        ip: clip(event.ip, MAX_IP),
        userAgent: clip(event.userAgent, MAX_USER_AGENT),
        requestId: clip(event.requestId, MAX_REQUEST_ID),
      },
    });
  } catch (error) {
    console.error("[audit] failed to persist audit log", event.action, error);
  }
}

export const AUDIT_ACTIONS = {
  loginSuccess: "auth.login.success",
  loginFailure: "auth.login.failure",
  loginLocked: "auth.login.locked",
  logout: "auth.logout",
  inviteMember: "org.member.invite",
  updateMemberRole: "org.member.role.update",
  disableMember: "org.member.disable",
  enableMember: "org.member.enable",
  removeMember: "org.member.remove",
  resetPassword: "org.member.password.reset",
  forgotPasswordRequest: "auth.password.forgot",
} as const;
