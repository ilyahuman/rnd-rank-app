import { z } from "zod";

export const planPhaseSchema = z.object({
  phase: z.enum(["30-day", "60-day", "90-day"]),
  goals: z.array(z.string()),
  milestones: z.array(z.string()),
  deliverables: z.array(z.string()),
  budgetAllocationPercent: z.number().min(0).max(100),
  teamAllocation: z.array(
    z.object({
      role: z.string(),
      count: z.number().int().min(1),
    })
  ),
  keyRisks: z.array(z.string()),
  goNoGoGate: z.string(),
});

export const planSchema = z.object({
  phases: z.array(planPhaseSchema).length(3),
  overallStrategy: z.string(),
  totalEstimatedCost: z.number().min(0),
});

export type PlanPhase = z.infer<typeof planPhaseSchema>;
export type Plan = z.infer<typeof planSchema>;
