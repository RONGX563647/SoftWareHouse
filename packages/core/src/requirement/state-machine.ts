export const REQUIREMENT_STATUSES = [
  "clarifying",
  "clarified",
  "in_progress",
  "accepting",
  "accepted",
  "closed",
] as const;

export type RequirementStatus = (typeof REQUIREMENT_STATUSES)[number];

export const REQUIREMENT_TRANSITIONS: Record<RequirementStatus, readonly RequirementStatus[]> = {
  clarifying: ["clarified"],
  clarified: ["in_progress", "clarifying"],
  in_progress: ["accepting"],
  accepting: ["accepted", "in_progress"],
  accepted: ["closed", "in_progress"],
  closed: [],
};

export function canTransition(from: RequirementStatus, to: RequirementStatus): boolean {
  return REQUIREMENT_TRANSITIONS[from].includes(to);
}

export function assertTransition(from: RequirementStatus, to: RequirementStatus): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid requirement transition: ${from} -> ${to}`);
  }
}
