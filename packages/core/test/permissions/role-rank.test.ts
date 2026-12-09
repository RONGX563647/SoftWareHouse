import { describe, expect, it } from "vitest";
import {
  ORG_ROLE_RANK,
  canAssignRole,
  canManageRole,
  type OrgRole,
} from "../../src/permissions/index";

/**
 * 组织角色的层级规则：owner > admin > member。
 *
 * 权限矩阵（`canOrg`）回答“能否管理成员”，层级回答“能管理哪些成员”。
 * 只有矩阵没有层级时，admin 可以降级 / 禁用 / 重置 owner 密码并自我提权。
 */
describe("ORG_ROLE_RANK", () => {
  it("orders owner above admin above member", () => {
    expect(ORG_ROLE_RANK.owner).toBeGreaterThan(ORG_ROLE_RANK.admin);
    expect(ORG_ROLE_RANK.admin).toBeGreaterThan(ORG_ROLE_RANK.member);
  });
});

describe("canManageRole · 只能管理严格低于自己的角色", () => {
  const cases: Array<[OrgRole, OrgRole, boolean]> = [
    ["owner", "admin", true],
    ["owner", "member", true],
    ["admin", "member", true],
    // 同级不可操作
    ["owner", "owner", false],
    ["admin", "admin", false],
    ["member", "member", false],
    // 不得以下犯上
    ["admin", "owner", false],
    ["member", "owner", false],
    ["member", "admin", false],
  ];

  for (const [actor, target, expected] of cases) {
    it(`${actor} -> ${target} = ${expected}`, () => {
      expect(canManageRole(actor, target)).toBe(expected);
    });
  }
});

describe("canAssignRole · 不得授予同级或更高角色（防自我提权）", () => {
  it("owner can assign any role", () => {
    expect(canAssignRole("owner", "admin")).toBe(true);
    expect(canAssignRole("owner", "member")).toBe(true);
  });

  it("admin can only assign member", () => {
    expect(canAssignRole("admin", "member")).toBe(true);
    // 关键回归：admin 不能把任何人（含自己）提升为 owner 或 admin
    expect(canAssignRole("admin", "owner")).toBe(false);
    expect(canAssignRole("admin", "admin")).toBe(false);
  });

  it("member cannot assign anything", () => {
    expect(canAssignRole("member", "member")).toBe(false);
    expect(canAssignRole("member", "admin")).toBe(false);
    expect(canAssignRole("member", "owner")).toBe(false);
  });

  it("never allows granting a role at or above your own", () => {
    const roles: OrgRole[] = ["owner", "admin", "member"];
    for (const actor of roles) {
      for (const next of roles) {
        if (ORG_ROLE_RANK[next] >= ORG_ROLE_RANK[actor]) {
          expect(canAssignRole(actor, next)).toBe(false);
        }
      }
    }
  });
});
