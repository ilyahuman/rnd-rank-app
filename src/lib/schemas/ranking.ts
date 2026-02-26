import { z } from "zod";

export const tierEnum = z.enum(["top_pick", "consider", "defer"]);

export const ideaScoreSchema = z.object({
  ideaId: z.string(),
  scores: z.object({
    impact: z.number().min(1).max(10),
    effort: z.number().min(1).max(10),
    risk: z.number().min(1).max(10),
    dataReadiness: z.number().min(1).max(10),
  }),
  compositeScore: z.number().min(0).max(10),
  rationale: z.string(),
  estimatedCostUsd: z.number().min(0),
  estimatedWeeks: z.number().min(0),
  estimatedTeamSize: z.number().int().min(1),
  tier: tierEnum,
});

export const rankingResponseSchema = z.object({
  rankings: z.array(ideaScoreSchema),
  summary: z.string(),
});

export type IdeaScore = z.infer<typeof ideaScoreSchema>;
export type Tier = z.infer<typeof tierEnum>;
export type RankingResponse = z.infer<typeof rankingResponseSchema>;

export const playbookTipSchema = z.object({
  section: z.string(),
  text: z.string(),
});

export type PlaybookTip = z.infer<typeof playbookTipSchema>;

export const tierLabels: Record<Tier, string> = {
  top_pick: "Top Pick",
  consider: "Consider",
  defer: "Defer",
};

export const tierColors: Record<Tier, string> = {
  top_pick: "bg-green-100 text-green-800",
  consider: "bg-yellow-100 text-yellow-800",
  defer: "bg-red-100 text-red-800",
};
