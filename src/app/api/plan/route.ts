import { NextRequest, NextResponse } from "next/server";
import { generateObject } from "ai";
import { ideaSchema } from "@/lib/schemas/idea";
import { constraintsSchema } from "@/lib/schemas/constraints";
import { ideaScoreSchema } from "@/lib/schemas/ranking";
import { planSchema } from "@/lib/schemas/plan";
import { scoringModel } from "@/lib/ai/openai";
import { buildPlanPrompt } from "@/lib/ai/plan-generator";
import { generateMockPlan, delay } from "@/lib/ai/mock-responses";
import { z } from "zod";

const requestSchema = z.object({
  ideas: z.array(ideaSchema),
  constraints: constraintsSchema,
  rankings: z.array(ideaScoreSchema),
});

async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ideas, constraints, rankings } = requestSchema.parse(body);

    // Mock mode — bypass OpenAI and return generated mock data
    if (process.env.MOCK_AI === "true") {
      await delay(1200);
      const plan = generateMockPlan(ideas, rankings, constraints);
      return NextResponse.json(plan);
    }

    const topRankings = rankings.filter((r) => r.tier !== "defer");
    const ideaMap = new Map(ideas.map((i) => [i.id, i]));
    const topIdeas = topRankings
      .map((score) => ({
        idea: ideaMap.get(score.ideaId)!,
        score,
      }))
      .filter((t) => t.idea);

    let graphContext = "";
    let playbookTips = "";

    try {
      const { getGraphContextForIdeas } = await import("@/lib/neo4j/graph-context");
      const ideaIds = topIdeas.map((t) =>
        t.idea.title.toLowerCase().trim().replace(/\s+/g, "_")
      );
      graphContext = await withTimeout(getGraphContextForIdeas(ideaIds), 3000, "");
    } catch (e) {
      console.log("Graph context unavailable:", (e as Error).message);
    }

    try {
      const { queryPlaybook } = await import("@/lib/neo4j/vector-store");
      const query = topIdeas.map((t) => t.idea.title).join(", ") + " execution plan";
      const tips = await withTimeout(queryPlaybook(query.slice(0, 1000), 5), 3000, []);
      playbookTips = tips.map((t) => `[${t.section}] ${t.text}`).join("\n\n");
    } catch (e) {
      console.log("Playbook unavailable:", (e as Error).message);
    }

    const prompt = buildPlanPrompt(topIdeas, constraints, graphContext, playbookTips);

    const { object } = await generateObject({
      model: scoringModel,
      schema: planSchema,
      prompt,
    });

    return NextResponse.json(object);
  } catch (error) {
    console.error("Plan error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
