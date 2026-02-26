import { streamObject } from "ai";
import { scoringModel } from "./openai";
import { rankingResponseSchema } from "@/lib/schemas/ranking";
import type { Idea } from "@/lib/schemas/idea";
import type { Constraints } from "@/lib/schemas/constraints";

export function buildScoringPrompt(
  ideas: Idea[],
  constraints: Constraints,
  graphContext: string,
  playbookTips: string
) {
  return `You are an expert R&D portfolio advisor. Score and rank these PoC ideas based on the given constraints.

## Ideas to Evaluate
${ideas.map((i, idx) => `${idx + 1}. **${i.title}** (${i.category})
   Description: ${i.description}
   Proposed by: ${i.proposedBy}
   Existing data: ${i.existingData || "None specified"}
   Data readiness: ${i.dataReadiness}`).join("\n\n")}

## Constraints
- Total Budget: $${constraints.totalBudgetUsd.toLocaleString()}
- Team Size: ${constraints.teamSize} people
- Timeline: ${constraints.timelineWeeks} weeks
- Risk Tolerance: ${constraints.riskTolerance}
- Priority Weights: Impact=${constraints.priorityWeights.impact}, Effort=${constraints.priorityWeights.effort}, Risk=${constraints.priorityWeights.risk}, DataReadiness=${constraints.priorityWeights.dataReadiness}

${graphContext ? `## Knowledge Graph Context\n${graphContext}\n` : ""}
${playbookTips ? `## Best Practices Tips\n${playbookTips}\n` : ""}

## Scoring Instructions
For each idea, provide:
1. **Scores** (1-10 each): impact, effort (lower=easier), risk (lower=safer), dataReadiness (higher=more ready)
2. **Composite Score**: Weighted combination using priority weights. For effort and risk, invert them (10-score) before weighting since lower is better.
   Formula: compositeScore = impact*w_impact + (10-effort)*w_effort + (10-risk)*w_risk + dataReadiness*w_dataReadiness
3. **Tier assignment**: top_pick (composite >= 7), consider (4-6.99), defer (< 4)
4. **Estimates**: cost in USD, timeline in weeks, team size needed
5. **Rationale**: 2-3 sentences explaining the scores

Also provide a brief overall summary (2-3 sentences) about the portfolio.

Return rankings sorted by compositeScore descending.`;
}

export async function scoreIdeas(
  ideas: Idea[],
  constraints: Constraints,
  graphContext: string,
  playbookTips: string
) {
  const prompt = buildScoringPrompt(ideas, constraints, graphContext, playbookTips);

  const result = streamObject({
    model: scoringModel,
    schema: rankingResponseSchema,
    prompt,
  });

  return result;
}
