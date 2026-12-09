import { describe, expect, it } from "vitest";
import {
  requirementStatusSchema,
  prioritySchema,
  transitionRequirementSchema,
  type PriorityContract,
} from "../src/index";

describe("requirementStatusSchema", () => {
  it("accepts every canonical status", () => {
    const statuses = [
      "clarifying",
      "clarified",
      "in_progress",
      "accepting",
      "accepted",
      "closed",
    ];
    for (const status of statuses) {
      expect(requirementStatusSchema.parse(status)).toBe(status);
    }
  });

  it("rejects unknown statuses and non-strings", () => {
    expect(requirementStatusSchema.safeParse("done").success).toBe(false);
    expect(requirementStatusSchema.safeParse(42).success).toBe(false);
  });
});

describe("prioritySchema", () => {
  it("accepts P0/P1/P2 only", () => {
    const valid: PriorityContract[] = ["P0", "P1", "P2"];
    for (const p of valid) expect(prioritySchema.parse(p)).toBe(p);
    expect(prioritySchema.safeParse("P3").success).toBe(false);
    expect(prioritySchema.safeParse("p0").success).toBe(false);
  });
});

describe("transitionRequirementSchema", () => {
  it("requires a non-empty id and a valid target status", () => {
    expect(
      transitionRequirementSchema.parse({ id: "req_1", to: "clarified" }),
    ).toEqual({ id: "req_1", to: "clarified" });
  });

  it("rejects an empty id", () => {
    expect(
      transitionRequirementSchema.safeParse({ id: "", to: "clarified" }).success,
    ).toBe(false);
  });

  it("rejects an unknown target status", () => {
    expect(
      transitionRequirementSchema.safeParse({ id: "req_1", to: "nope" }).success,
    ).toBe(false);
  });

  it("rejects missing fields", () => {
    expect(transitionRequirementSchema.safeParse({ id: "req_1" }).success).toBe(
      false,
    );
  });
});
