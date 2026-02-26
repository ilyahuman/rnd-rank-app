import { generateObject } from "ai";
import { scoringModel } from "./openai";
import { experimentCardSchema } from "@/lib/schemas/experiment-card";
import type { Idea } from "@/lib/schemas/idea";
import type { IdeaScore } from "@/lib/schemas/ranking";

export async function generateExperimentCard(
  idea: Idea,
  score: IdeaScore,
  graphContext: string,
  playbookTips: string
) {
  const { object } = await generateObject({
    model: scoringModel,
    schema: experimentCardSchema,
    prompt: `You are an expert R&D experiment designer. Create a detailed experiment card for this PoC idea.

## Idea
**${idea.title}** (${idea.category})
${idea.description}

Proposed by: ${idea.proposedBy}
Existing data: ${idea.existingData || "None specified"}
Data readiness: ${idea.dataReadiness}

## AI Scoring Results
- Impact: ${score.scores.impact}/10
- Effort: ${score.scores.effort}/10
- Risk: ${score.scores.risk}/10
- Data Readiness: ${score.scores.dataReadiness}/10
- Composite Score: ${score.compositeScore.toFixed(1)}
- Tier: ${score.tier}
- Rationale: ${score.rationale}
- Estimated Cost: $${score.estimatedCostUsd.toLocaleString()}
- Estimated Timeline: ${score.estimatedWeeks} weeks

${graphContext ? `## Knowledge Graph Context\n${graphContext}\n` : ""}
${playbookTips ? `## Best Practices\n${playbookTips}\n` : ""}

## Instructions
Create a comprehensive experiment card with:
1. Clear problem statement
2. Hypothesis in "If X, then Y, because Z" format
3. Dataset details (description, source, size, readiness actions needed)
4. Methodology steps
5. Success metrics with specific targets and measurement methods
6. Go/No-Go criteria (conditions for go, no-go, and pivot options)

Use the idea ID "${idea.id}" and title "${idea.title}" in the response.`,
  });

  return object;
}
