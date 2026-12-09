export type OrgRole = "owner" | "admin" | "member";

export type ProjectRole = "owner" | "pm" | "dev" | "qa" | "viewer";

export type Action =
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

export interface Actor {
  id: string;
  orgRole: OrgRole;
  projectRoles: Readonly<Record<string, ProjectRole>>;
}

export interface Resource {
  projectId?: string;
  ownerId?: string;
}

const PROJECT_EDIT_ROLES: readonly ProjectRole[] = ["owner", "pm", "dev"];
const PROJECT_ADMIN_ROLES: readonly ProjectRole[] = ["owner", "pm"];
const PROJECT_ACCEPT_ROLES: readonly ProjectRole[] = ["owner", "pm", "qa"];
const PROJECT_AGENT_ROLES: readonly ProjectRole[] = ["owner", "pm", "dev", "qa"];

const READ_ACTIONS = new Set<Action>([
  "project:view",
  "requirement:view",
  "task:view",
  "artifact:view",
  "release:view",
  "knowledge:view",
]);

const PROJECT_ADMIN_ACTIONS = new Set<Action>([
  "project:edit",
  "project:manage_member",
  "release:approve",
  "agent:manage",
]);

const EDIT_ACTIONS = new Set<Action>([
  "requirement:edit",
  "requirement:transition",
  "task:edit",
  "task:assign",
  "knowledge:edit",
]);

const ACCEPT_ACTIONS = new Set<Action>(["artifact:accept"]);
const AGENT_USE_ACTIONS = new Set<Action>(["agent:use"]);
const ROLLBACK_ACTIONS = new Set<Action>(["release:rollback"]);

function roleFor(actor: Actor, resource: Resource): ProjectRole | undefined {
  if (!resource.projectId) return undefined;
  return actor.projectRoles[resource.projectId];
}

function isOrgAdmin(actor: Actor): boolean {
  return actor.orgRole === "owner" || actor.orgRole === "admin";
}

function hasRole(role: ProjectRole, allowed: readonly ProjectRole[]): boolean {
  return allowed.includes(role);
}

export function can(actor: Actor, action: Action, resource: Resource = {}): boolean {
  const projectRole = roleFor(actor, resource);

  if (isOrgAdmin(actor)) return true;
  if (!projectRole) return false;

  if (READ_ACTIONS.has(action)) return true;
  if (ROLLBACK_ACTIONS.has(action)) return projectRole === "owner";
  if (PROJECT_ADMIN_ACTIONS.has(action)) return hasRole(projectRole, PROJECT_ADMIN_ROLES);
  if (EDIT_ACTIONS.has(action)) return hasRole(projectRole, PROJECT_EDIT_ROLES);
  if (ACCEPT_ACTIONS.has(action)) return hasRole(projectRole, PROJECT_ACCEPT_ROLES);
  if (AGENT_USE_ACTIONS.has(action)) return hasRole(projectRole, PROJECT_AGENT_ROLES);

  return false;
}
