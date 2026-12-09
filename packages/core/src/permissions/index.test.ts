import { describe, expect, it } from "vitest";
import { can, type Actor } from "./index";

const owner: Actor = { id: "u1", orgRole: "owner", projectRoles: {} };
const dev: Actor = { id: "u2", orgRole: "member", projectRoles: { p1: "dev" } };
const qa: Actor = { id: "u3", orgRole: "member", projectRoles: { p1: "qa" } };
const viewer: Actor = { id: "u4", orgRole: "member", projectRoles: { p1: "viewer" } };
const outsider: Actor = { id: "u5", orgRole: "member", projectRoles: {} };
const pm: Actor = { id: "u6", orgRole: "member", projectRoles: { p1: "pm" } };
const projectOwner: Actor = { id: "u7", orgRole: "member", projectRoles: { p1: "owner" } };

describe("can", () => {
  it("allows org admins to manage any project", () => {
    expect(can(owner, "project:manage_member", { projectId: "p1" })).toBe(true);
    expect(can(owner, "release:rollback", { projectId: "p1" })).toBe(true);
  });

  it("allows developers to edit requirements and tasks", () => {
    expect(can(dev, "requirement:edit", { projectId: "p1" })).toBe(true);
    expect(can(dev, "requirement:transition", { projectId: "p1" })).toBe(true);
    expect(can(dev, "task:assign", { projectId: "p1" })).toBe(true);
  });

  it("does not allow developers to accept artifacts or release", () => {
    expect(can(dev, "artifact:accept", { projectId: "p1" })).toBe(false);
    expect(can(dev, "release:approve", { projectId: "p1" })).toBe(false);
  });

  it("allows QA to accept artifacts", () => {
    expect(can(qa, "artifact:accept", { projectId: "p1" })).toBe(true);
    expect(can(qa, "requirement:edit", { projectId: "p1" })).toBe(false);
  });

  it("allows viewers to read but not write", () => {
    expect(can(viewer, "project:view", { projectId: "p1" })).toBe(true);
    expect(can(viewer, "requirement:view", { projectId: "p1" })).toBe(true);
    expect(can(viewer, "requirement:edit", { projectId: "p1" })).toBe(false);
  });

  it("denies users who are not project members", () => {
    expect(can(outsider, "project:view", { projectId: "p1" })).toBe(false);
    expect(can(outsider, "agent:use", { projectId: "p1" })).toBe(false);
  });

  it("gives project admins project-level management", () => {
    expect(can(pm, "project:edit", { projectId: "p1" })).toBe(true);
    expect(can(pm, "project:manage_member", { projectId: "p1" })).toBe(true);
    expect(can(pm, "release:approve", { projectId: "p1" })).toBe(true);
    expect(can(pm, "release:rollback", { projectId: "p1" })).toBe(false);
  });

  it("allows only project owners to roll back releases", () => {
    expect(can(projectOwner, "release:rollback", { projectId: "p1" })).toBe(true);
    expect(can(viewer, "release:rollback", { projectId: "p1" })).toBe(false);
  });

  it("allows developers and QA to use agents", () => {
    expect(can(dev, "agent:use", { projectId: "p1" })).toBe(true);
    expect(can(qa, "agent:use", { projectId: "p1" })).toBe(true);
    expect(can(viewer, "agent:use", { projectId: "p1" })).toBe(false);
  });

  it("denies project-scoped actions when no project context is provided", () => {
    expect(can(dev, "requirement:edit")).toBe(false);
  });

  it("denies unknown actions defensively", () => {
    expect(can(dev, "unknown:action" as never, { projectId: "p1" })).toBe(false);
  });
});
