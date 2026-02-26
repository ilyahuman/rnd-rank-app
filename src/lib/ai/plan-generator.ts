import { streamObject } from "ai";
import { scoringModel } from "./openai";
import { planSchema } from "@/lib/schemas/plan";
import type { IdeaScore } from "@/lib/schemas/ranking";
import type { Idea } from "@/lib/schemas/idea";
import type { Constraints } from "@/lib/schemas/constraints";

export function buildPlanPrompt(
  topIdeas: { idea: Idea; score: IdeaScore }[],
  constraints: Constraints,
  graphContext: string,
  playbookTips: string
) {
  return `You are an expert R&D program manager. Create a 30-60-90 day execution plan for the top-ranked PoC ideas.

## Top Ideas to Execute
${topIdeas.map((t, i) => `${i + 1}. **${t.idea.title}** (Tier: ${t.score.tier}, Composite: ${t.score.compositeScore.toFixed(1)})
   ${t.idea.description}
   Est. cost: $${t.score.estimatedCostUsd.toLocaleString()}, ${t.score.estimatedWeeks} weeks, ${t.score.estimatedTeamSize} people`).join("\n\n")}

## Constraints
- Total Budget: $${constraints.totalBudgetUsd.toLocaleString()}
- Team Size: ${constraints.teamSize} people
- Timeline: ${constraints.timelineWeeks} weeks
- Risk Tolerance: ${constraints.riskTolerance}

${graphContext ? `## Knowledge Graph Context\n${graphContext}\n` : ""}
${playbookTips ? `## Best Practices\n${playbookTips}\n` : ""}

## Instructions
Create a 3-phase plan (30-day, 60-day, 90-day) that:
1. Sequences ideas based on dependencies and quick wins
2. Allocates budget across phases (should sum to ~100%)
3. Assigns team roles per phase
4. Identifies key risks per phase
5. Sets clear go/no-go gates between phases
6. Defines concrete milestones and deliverables

Provide an overall strategy summary and total estimated cost.`;
}

export async function generatePlan(
  topIdeas: { idea: Idea; score: IdeaScore }[],
  constraints: Constraints,
  graphContext: string,
  playbookTips: string
) {
  const prompt = buildPlanPrompt(topIdeas, constraints, graphContext, playbookTips);

  return streamObject({
    model: scoringModel,
    schema: planSchema,
    prompt,
  });
}
