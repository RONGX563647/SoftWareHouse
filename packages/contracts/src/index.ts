import { z } from "zod";

export const requirementStatusSchema = z.enum([
  "clarifying",
  "clarified",
  "in_progress",
  "accepting",
  "accepted",
  "closed",
]);

export const prioritySchema = z.enum(["P0", "P1", "P2"]);

export const transitionRequirementSchema = z.object({
  id: z.string().min(1),
  to: requirementStatusSchema,
});

export type RequirementStatusContract = z.infer<typeof requirementStatusSchema>;
export type PriorityContract = z.infer<typeof prioritySchema>;
export type TransitionRequirementInput = z.infer<typeof transitionRequirementSchema>;
