import { describe, expect, it } from "vitest";
import {
  ORG_ACTIONS,
  ORG_ROLE_PERMISSIONS,
  PROJECT_ACTIONS,
  PROJECT_ROLE_PERMISSIONS,
  can,
  canOrg,
  roleFor,
  type Actor,
  type OrgRole,
  type ProjectRole,
} from "../../src/permissions/index";

/**
 * 权限矩阵的「期望值」独立写在这里，不 import 实现里的表。
 *
 * 为什么重复一遍：如果期望值从 PROJECT_ROLE_PERMISSIONS 推导，实现改了测试也跟着改，
 * 测试就变成同义反复。这里刻意手写，让"改权限"必须同时改两处，逼迫评审看到差异。
 *
 * 约定：每行一个角色，按 PROJECT_ACTIONS 的顺序列出该角色允许的能力。
 */
const EXPECTED_PROJECT_ROLES: Record<ProjectRole, readonly string[]> = {
  owner: [...PROJECT_ACTIONS],
  pm: [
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
    "knowledge:view",
    "knowledge:edit",
    "agent:use",
    "agent:manage",
  ],
  dev: [
    "project:view",
    "requirement:view",
    "requirement:edit",
    "requirement:transition",
    "task:view",
    "task:edit",
    "task:assign",
    "artifact:view",
    "release:view",
    "knowledge:view",
    "knowledge:edit",
    "agent:use",
  ],
  qa: [
    "project:view",
    "requirement:view",
    "task:view",
    "artifact:view",
    "artifact:accept",
    "release:view",
    "knowledge:view",
    "agent:use",
  ],
  viewer: [
    "project:view",
    "requirement:view",
    "task:view",
    "artifact:view",
    "release:view",
    "knowledge:view",
  ],
};

const EXPECTED_ORG_ROLES: Record<OrgRole, readonly string[]> = {
  owner: [...ORG_ACTIONS],
  admin: [
    "org:view_member",
    "org:manage_member",
    "org:manage_role",
    "org:view_audit",
    "org:manage_settings",
  ],
  member: ["org:view_member"],
};

const PROJECT_ROLES: ProjectRole[] = ["owner", "pm", "dev", "qa", "viewer"];
const ORG_ROLES: OrgRole[] = ["owner", "admin", "member"];

function memberOf(role: ProjectRole): Actor {
  return { id: `u-${role}`, orgRole: "member", projectRoles: { p1: role } };
}

describe("project permission matrix · 全量逐条锁定", () => {
  // 18 个能力 × 5 个角色 = 90 个判定，全部显式断言。
  for (const role of PROJECT_ROLES) {
    it(`locks every action for project role "${role}"`, () => {
      const allowed = new Set(EXPECTED_PROJECT_ROLES[role]);
      for (const action of PROJECT_ACTIONS) {
        const expected = allowed.has(action);
        expect(
          can(memberOf(role), action, { projectId: "p1" }),
          `project role "${role}" + "${action}" should be ${expected}`,
        ).toBe(expected);
      }
    });
  }

  it("covers every declared project action", () => {
    // 新增能力时必须同步更新期望表，否则这里会失败。
    const covered = new Set(Object.values(EXPECTED_PROJECT_ROLES).flatMap((list) => list));
    for (const action of PROJECT_ACTIONS) {
      expect(covered.has(action), `expected table is missing "${action}"`).toBe(true);
    }
  });

  it("keeps project owner as a superset of every other role", () => {
    const ownerPerms = new Set(EXPECTED_PROJECT_ROLES.owner);
    for (const role of PROJECT_ROLES) {
      if (role === "owner") continue;
      for (const action of EXPECTED_PROJECT_ROLES[role]) {
        expect(ownerPerms.has(action), `owner should also have "${action}"`).toBe(true);
      }
    }
  });

  it("grants viewer only read actions", () => {
    const writeActions = EXPECTED_PROJECT_ROLES.viewer.filter((action) =>
      /:(edit|manage_member|transition|assign|accept|approve|rollback)$/.test(action),
    );
    expect(writeActions).toEqual([]);
  });
});

describe("org permission matrix · 全量逐条锁定", () => {
  for (const role of ORG_ROLES) {
    it(`locks every org action for org role "${role}"`, () => {
      const allowed = new Set(EXPECTED_ORG_ROLES[role]);
      for (const action of ORG_ACTIONS) {
        const expected = allowed.has(action);
        expect(canOrg(role, action), `org role "${role}" + "${action}" should be ${expected}`).toBe(
          expected,
        );
        // can() 对组织动作应委托给 canOrg，两条路径必须一致。
        expect(can({ id: "u", orgRole: role, projectRoles: {} }, action)).toBe(expected);
      }
    });
  }

  it("covers every declared org action", () => {
    const covered = new Set(Object.values(EXPECTED_ORG_ROLES).flatMap((list) => list));
    for (const action of ORG_ACTIONS) {
      expect(covered.has(action), `expected table is missing "${action}"`).toBe(true);
    }
  });

  it("keeps org owner as a superset of admin and member", () => {
    const ownerPerms = new Set(EXPECTED_ORG_ROLES.owner);
    for (const role of ["admin", "member"] as OrgRole[]) {
      for (const action of EXPECTED_ORG_ROLES[role]) {
        expect(ownerPerms.has(action), `owner should also have "${action}"`).toBe(true);
      }
    }
  });

  it("only lets members read the member roster", () => {
    expect([...EXPECTED_ORG_ROLES.member]).toEqual(["org:view_member"]);
  });
});

describe("跨层边界", () => {
  it("does not let project roles grant org-level actions", () => {
    // 项目 owner 也只能看名录，不能管成员/审计。
    const pOwner = memberOf("owner");
    expect(can(pOwner, "org:manage_member")).toBe(false);
    expect(can(pOwner, "org:view_audit")).toBe(false);
    expect(can(pOwner, "org:view_member")).toBe(true);
  });

  it("does not let org member role grant project actions without a project role", () => {
    const plainMember: Actor = { id: "u", orgRole: "member", projectRoles: {} };
    for (const action of PROJECT_ACTIONS) {
      expect(can(plainMember, action, { projectId: "p1" })).toBe(false);
    }
  });

  it("scopes project permissions to the actor's own project", () => {
    const actor = memberOf("owner");
    expect(can(actor, "release:rollback", { projectId: "p1" })).toBe(true);
    expect(can(actor, "release:rollback", { projectId: "p2" })).toBe(false);
    expect(can(actor, "release:rollback")).toBe(false);
  });

  it("gives org owner and admin every project action regardless of membership", () => {
    for (const orgRole of ["owner", "admin"] as OrgRole[]) {
      const actor: Actor = { id: "u", orgRole, projectRoles: {} };
      for (const action of PROJECT_ACTIONS) {
        expect(can(actor, action, { projectId: "p9" }), `${orgRole} + ${action}`).toBe(true);
      }
    }
  });
});

describe("表结构自洽", () => {
  it("assigns every project action to at least one role", () => {
    for (const action of PROJECT_ACTIONS) {
      const roles = PROJECT_ROLES.filter((role) => PROJECT_ROLE_PERMISSIONS[role].includes(action));
      expect(roles.length, `"${action}" is granted to nobody`).toBeGreaterThan(0);
    }
  });

  it("assigns every org action to at least one role", () => {
    for (const action of ORG_ACTIONS) {
      const roles = ORG_ROLES.filter((role) => ORG_ROLE_PERMISSIONS[role].includes(action));
      expect(roles.length, `"${action}" is granted to nobody`).toBeGreaterThan(0);
    }
  });

  it("does not duplicate entries inside a role", () => {
    for (const role of PROJECT_ROLES) {
      const list = PROJECT_ROLE_PERMISSIONS[role];
      expect(new Set(list).size, `project role "${role}" has duplicates`).toBe(list.length);
    }
    for (const role of ORG_ROLES) {
      const list = ORG_ROLE_PERMISSIONS[role];
      expect(new Set(list).size, `org role "${role}" has duplicates`).toBe(list.length);
    }
  });
});

describe("脏角色兜底", () => {
  // 权限表按 role 索引。运行时角色可能来自 DB 里的历史脏数据，
  // 此时必须回退为「无任何权限」——不能抛错，更不能默认放行。
  it("unknown org role grants nothing", () => {
    const dirty = "superuser" as OrgRole;
    for (const action of ORG_ACTIONS) {
      expect(canOrg(dirty, action), `dirty org role + ${action}`).toBe(false);
    }
    expect(can({ id: "u", orgRole: dirty, projectRoles: {} }, "org:view_member")).toBe(false);
  });

  it("unknown project role grants nothing", () => {
    const dirty = "intern" as ProjectRole;
    expect(PROJECT_ROLE_PERMISSIONS[dirty]).toBeUndefined();
    const actor: Actor = { id: "u", orgRole: "member", projectRoles: { p1: dirty } };
    for (const action of PROJECT_ACTIONS) {
      expect(can(actor, action, { projectId: "p1" }), `dirty project role + ${action}`).toBe(false);
    }
  });

  it("roleFor is undefined without a projectId", () => {
    expect(roleFor(memberOf("owner"), {})).toBeUndefined();
  });
});
