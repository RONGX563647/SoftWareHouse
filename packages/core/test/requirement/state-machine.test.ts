import { describe, expect, it } from "vitest";
import {
  REQUIREMENT_STATUSES,
  REQUIREMENT_TRANSITIONS,
  assertTransition,
  canTransition,
  type RequirementStatus,
} from "../../src/requirement/state-machine";

describe("requirement state machine", () => {
  it("allows the documented forward flow", () => {
    expect(canTransition("clarifying", "clarified")).toBe(true);
    expect(canTransition("clarified", "in_progress")).toBe(true);
    expect(canTransition("in_progress", "accepting")).toBe(true);
    expect(canTransition("accepting", "accepted")).toBe(true);
    expect(canTransition("accepted", "closed")).toBe(true);
  });

  it("supports returning for clarification and rework", () => {
    expect(canTransition("clarified", "clarifying")).toBe(true);
    expect(canTransition("accepting", "in_progress")).toBe(true);
    expect(canTransition("accepted", "in_progress")).toBe(true);
  });

  it("rejects skipping states and closed transitions", () => {
    expect(canTransition("clarifying", "in_progress")).toBe(false);
    expect(canTransition("in_progress", "accepted")).toBe(false);
    expect(canTransition("closed", "clarifying")).toBe(false);
  });

  it("does not throw on valid transitions", () => {
    expect(() => assertTransition("clarifying", "clarified")).not.toThrow();
  });

  it("throws on invalid transitions", () => {
    expect(() => assertTransition("clarifying", "accepted")).toThrow(
      "Invalid requirement transition",
    );
  });

  it("covers every status in the transition table", () => {
    for (const status of REQUIREMENT_STATUSES) {
      expect(REQUIREMENT_TRANSITIONS[status]).toBeDefined();
      for (const target of REQUIREMENT_TRANSITIONS[status]) {
        expect(canTransition(status, target as RequirementStatus)).toBe(true);
      }
    }
  });
});
