export type OrgRole = "owner" | "admin" | "member";

export type ProjectRole = "owner" | "pm" | "dev" | "qa" | "viewer";

export type OrgAction =
  | "org:view_member"
  | "org:manage_member"
  | "org:manage_role"
  | "org:view_audit"
  | "org:manage_settings";

export type ProjectAction =
  | "project:view"
  | "project:edit"
  | "project:manage_member"
  | "requirement:view"
  | "requirement:edit"
  | "requirement:transition"
  | "task:view"
  | "task:edit"
  | "task:assign"
  | "artifact:view"
  | "artifact:accept"
  | "release:view"
  | "release:approve"
  | "release:rollback"
  | "knowledge:view"
  | "knowledge:edit"
  | "agent:use"
  | "agent:manage";

export type Action = OrgAction | ProjectAction;

export interface Actor {
  id: string;
  orgRole: OrgRole;
  projectRoles: Readonly<Record<string, ProjectRole>>;
}

export interface Resource {
  projectId?: string;
  ownerId?: string;
}

export const ORG_ROLE_LABELS: Readonly<Record<OrgRole, string>> = {
  owner: "所有者",
  admin: "管理员",
  member: "成员",
};

export const PROJECT_ROLE_LABELS: Readonly<Record<ProjectRole, string>> = {
  owner: "项目负责人",
  pm: "项目经理",
  dev: "开发者",
  qa: "测试",
  viewer: "只读",
};

export const ACTION_LABELS: Readonly<Record<Action, string>> = {
  "org:view_member": "查看成员",
  "org:manage_member": "成员管理",
  "org:manage_role": "权限配置",
  "org:view_audit": "审计查看",
  "org:manage_settings": "组织设置",
  "project:view": "查看项目",
  "project:edit": "编辑项目",
  "project:manage_member": "管理项目成员",
  "requirement:view": "查看需求",
  "requirement:edit": "创建/编辑需求",
  "requirement:transition": "需求流转",
  "task:view": "查看任务",
  "task:edit": "创建/编辑任务",
  "task:assign": "任务指派",
  "artifact:view": "查看产物",
  "artifact:accept": "验收产物",
  "release:view": "查看发布",
  "release:approve": "发布审批",
  "release:rollback": "回滚发布",
  "knowledge:view": "查看知识",
  "knowledge:edit": "编辑知识",
  "agent:use": "使用 Agent",
  "agent:manage": "管理 Agent",
};

export const ORG_ACTIONS: readonly OrgAction[] = [
  "org:view_member",
  "org:manage_member",
  "org:manage_role",
  "org:view_audit",
  "org:manage_settings",
];

export const PROJECT_ACTIONS: readonly ProjectAction[] = [
  "project:view",
  "project:edit",
  "project:manage_member",
  "requirement:view",
  "requirement:edit",
  "requirement:transition",
  "task:view",
  "task:edit",
  "task:assign",
  "artifact:view",
  "artifact:accept",
  "release:view",
  "release:approve",
  "release:rollback",
  "knowledge:view",
  "knowledge:edit",
  "agent:use",
  "agent:manage",
];

const READ_ACTIONS: readonly ProjectAction[] = [
  "project:view",
  "requirement:view",
  "task:view",
  "artifact:view",
  "release:view",
  "knowledge:view",
];

/**
 * 项目角色权限矩阵（表驱动，`can()` 与设置页共用同一份定义）。
 * 修改矩阵必须同步评审技术文档 06 §5.3。
 */
export const PROJECT_ROLE_PERMISSIONS: Readonly<Record<ProjectRole, readonly ProjectAction[]>> = {
  owner: PROJECT_ACTIONS,
  pm: [
    ...READ_ACTIONS,
    "project:edit",
    "project:manage_member",
    "requirement:edit",
    "requirement:transition",
    "task:edit",
    "task:assign",
    "artifact:accept",
    "release:approve",
    "knowledge:edit",
    "agent:use",
    "agent:manage",
  ],
  dev: [
    ...READ_ACTIONS,
    "requirement:edit",
    "requirement:transition",
    "task:edit",
    "task:assign",
    "knowledge:edit",
    "agent:use",
  ],
  qa: [...READ_ACTIONS, "artifact:accept", "agent:use"],
  viewer: READ_ACTIONS,
};

/**
 * 组织角色对组织级动作的权限矩阵。
 * owner 拥有全部；admin 负责成员、审计与配置；member 只能查看成员名录。
 */
export const ORG_ROLE_PERMISSIONS: Readonly<Record<OrgRole, readonly OrgAction[]>> = {
  owner: ORG_ACTIONS,
  admin: [
    "org:view_member",
    "org:manage_member",
    "org:manage_role",
    "org:view_audit",
    "org:manage_settings",
  ],
  member: ["org:view_member"],
};

export function isOrgAction(action: string): action is OrgAction {
  return (ORG_ACTIONS as readonly string[]).includes(action);
}

export function isProjectAction(action: string): action is ProjectAction {
  return (PROJECT_ACTIONS as readonly string[]).includes(action);
}

export function canOrg(orgRole: OrgRole, action: OrgAction): boolean {
  return (ORG_ROLE_PERMISSIONS[orgRole] ?? []).includes(action);
}

/**
 * 组织角色的层级权重，用于「不能动比自己高的角色」这类越权校验。
 *
 * 权限矩阵（`canOrg`）回答“能不能管理成员”，层级回答“能管理哪些成员”，
 * 两者必须同时成立。缺了层级，admin 就能把 owner 降级或重置 owner 密码。
 */
export const ORG_ROLE_RANK: Readonly<Record<OrgRole, number>> = {
  owner: 2,
  admin: 1,
  member: 0,
};

/** 角色是否可被 `actorRole` 管理（严格低于自己才能管理）。 */
export function canManageRole(actorRole: OrgRole, targetRole: OrgRole): boolean {
  return ORG_ROLE_RANK[actorRole] > ORG_ROLE_RANK[targetRole];
}

/** 角色是否可将他人设为 `nextRole`（不得授予与自己同级或更高的角色）。 */
export function canAssignRole(actorRole: OrgRole, nextRole: OrgRole): boolean {
  return ORG_ROLE_RANK[actorRole] > ORG_ROLE_RANK[nextRole];
}

export function roleFor(actor: Actor, resource: Resource): ProjectRole | undefined {
  if (!resource.projectId) return undefined;
  return actor.projectRoles[resource.projectId];
}

export function can(actor: Actor, action: Action, resource: Resource = {}): boolean {
  if (isOrgAction(action)) return canOrg(actor.orgRole, action);

  if (actor.orgRole === "owner" || actor.orgRole === "admin") return true;

  const projectRole = roleFor(actor, resource);
  if (!projectRole || !isProjectAction(action)) return false;

  return (PROJECT_ROLE_PERMISSIONS[projectRole] ?? []).includes(action);
}

export interface OrgMatrixRow {
  action: OrgAction;
  label: string;
  roles: Record<OrgRole, boolean>;
}

export interface ProjectMatrixRow {
  action: ProjectAction;
  label: string;
  roles: Record<ProjectRole, boolean>;
}

export function getOrgPermissionMatrix(): OrgMatrixRow[] {
  return ORG_ACTIONS.map((action) => ({
    action,
    label: ACTION_LABELS[action],
    roles: {
      owner: canOrg("owner", action),
      admin: canOrg("admin", action),
      member: canOrg("member", action),
    },
  }));
}

export function getProjectPermissionMatrix(): ProjectMatrixRow[] {
  const roles: ProjectRole[] = ["owner", "pm", "dev", "qa", "viewer"];
  return PROJECT_ACTIONS.map((action) => ({
    action,
    label: ACTION_LABELS[action],
    roles: roles.reduce(
      (acc, role) => {
        acc[role] = PROJECT_ROLE_PERMISSIONS[role].includes(action);
        return acc;
      },
      {} as Record<ProjectRole, boolean>,
    ),
  }));
}
