import { z } from "zod";

export const riskToleranceEnum = z.enum(["low", "medium", "high"]);

export const priorityWeightsSchema = z
  .object({
    impact: z.number().min(0).max(1),
    effort: z.number().min(0).max(1),
    risk: z.number().min(0).max(1),
    dataReadiness: z.number().min(0).max(1),
  })
  .refine(
    (w) => Math.abs(w.impact + w.effort + w.risk + w.dataReadiness - 1.0) < 0.01,
    { message: "Weights must sum to 1.0" }
  );

export const constraintsSchema = z.object({
  totalBudgetUsd: z.number().min(0),
  teamSize: z.number().int().min(1),
  timelineWeeks: z.number().int().min(1),
  riskTolerance: riskToleranceEnum,
  priorityWeights: priorityWeightsSchema,
});

export type Constraints = z.infer<typeof constraintsSchema>;
export type RiskTolerance = z.infer<typeof riskToleranceEnum>;
export type PriorityWeights = z.infer<typeof priorityWeightsSchema>;
