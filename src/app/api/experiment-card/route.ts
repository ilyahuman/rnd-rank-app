import { NextRequest, NextResponse } from "next/server";
import { ideaSchema } from "@/lib/schemas/idea";
import { ideaScoreSchema } from "@/lib/schemas/ranking";
import { generateExperimentCard } from "@/lib/ai/card-generator";
import { generateMockExperimentCard, generateMockExperimentTips, delay } from "@/lib/ai/mock-responses";
import type { PlaybookTip } from "@/lib/schemas/ranking";
import { z } from "zod";

const requestSchema = z.object({
  idea: ideaSchema,
  score: ideaScoreSchema,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { idea, score } = requestSchema.parse(body);

    // Mock mode — bypass OpenAI and return generated mock data
    if (process.env.MOCK_AI === "true") {
      await delay(800);
      const card = generateMockExperimentCard(idea, score);
      const tips = generateMockExperimentTips(idea);
      return NextResponse.json({ ...card, playbookTips: tips });
    }

    let graphContext = "";
    let playbookTipsPrompt = "";
    let playbookTipsResult: PlaybookTip[] = [];

    try {
      const { getGraphContextForIdea } = await import("@/lib/neo4j/graph-context");
      const ideaId = idea.title.toLowerCase().trim().replace(/\s+/g, "_");
      graphContext = await getGraphContextForIdea(ideaId);
    } catch (e) {
      console.log("Graph context unavailable:", (e as Error).message);
    }

    try {
      const { queryPlaybook } = await import("@/lib/neo4j/vector-store");
      const tips = await queryPlaybook(
        `${idea.title} experiment design hypothesis metrics`,
        5
      );
      playbookTipsResult = tips.map((t) => ({ section: t.section, text: t.text }));
      playbookTipsPrompt = tips.map((t) => `[${t.section}] ${t.text}`).join("\n\n");
    } catch (e) {
      console.log("Playbook unavailable:", (e as Error).message);
    }

    const card = await generateExperimentCard(idea, score, graphContext, playbookTipsPrompt);
    return NextResponse.json({ ...card, playbookTips: playbookTipsResult });
  } catch (error) {
    console.error("Experiment card error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
