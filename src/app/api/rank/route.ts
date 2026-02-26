import { NextRequest, NextResponse } from "next/server";
import { generateObject } from "ai";
import { ideaSchema } from "@/lib/schemas/idea";
import { constraintsSchema } from "@/lib/schemas/constraints";
import { rankingResponseSchema } from "@/lib/schemas/ranking";
import { scoringModel } from "@/lib/ai/openai";
import { buildScoringPrompt } from "@/lib/ai/scoring";
import { generateMockRankings, generateMockPlaybookTips, delay } from "@/lib/ai/mock-responses";
import type { PlaybookTip } from "@/lib/schemas/ranking";
import { z } from "zod";

const requestSchema = z.object({
  ideas: z.array(ideaSchema),
  constraints: constraintsSchema,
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
    const { ideas, constraints } = requestSchema.parse(body);

    // Mock mode — bypass OpenAI and return generated mock data
    if (process.env.MOCK_AI === "true") {
      await delay(1500); // simulate AI processing
      const result = generateMockRankings(ideas, constraints);
      const playbookTipsResult = generateMockPlaybookTips(ideas, constraints);

      // Hybrid mode: write mock graph data to real Neo4j (fire-and-forget)
      if (process.env.USE_NEO4J === "true") {
        import("@/lib/ai/mock-responses").then(({ generateMockGraphData }) => {
          const { nodes, edges } = generateMockGraphData(ideas);
          return import("@/lib/neo4j/graph-store").then(({ batchUpsertGraphData }) =>
            batchUpsertGraphData(nodes, edges)
          );
        }).then(({ nodesWritten, edgesWritten }) => {
          console.log(`Hybrid mode: wrote ${nodesWritten} nodes, ${edgesWritten} edges to Neo4j`);
        }).catch((e) => {
          console.log("Hybrid mode Neo4j write failed:", (e as Error).message);
        });
      }

      return NextResponse.json({ ...result, playbookTips: playbookTipsResult });
    }

    // Gather context with timeouts — Neo4j may not be running
    let graphContext = "";
    let playbookTipsPrompt = "";
    let playbookTipsResult: PlaybookTip[] = [];

    try {
      const { getGraphContextForIdeas } = await import("@/lib/neo4j/graph-context");
      const ideaIds = ideas.map((i) =>
        i.title.toLowerCase().trim().replace(/\s+/g, "_")
      );
      graphContext = await withTimeout(getGraphContextForIdeas(ideaIds), 3000, "");
    } catch (e) {
      console.log("Graph context unavailable:", (e as Error).message);
    }

    try {
      const { queryPlaybook } = await import("@/lib/neo4j/vector-store");
      const query = ideas.map((i) => `${i.title}: ${i.description}`).join(". ");
      const tips = await withTimeout(queryPlaybook(query.slice(0, 1000), 5), 3000, []);
      playbookTipsResult = tips.map((t) => ({ section: t.section, text: t.text }));
      playbookTipsPrompt = tips
        .map((t) => `[${t.section}] ${t.text}`)
        .join("\n\n");
    } catch (e) {
      console.log("Playbook tips unavailable:", (e as Error).message);
    }

    const prompt = buildScoringPrompt(ideas, constraints, graphContext, playbookTipsPrompt);

    const { object } = await generateObject({
      model: scoringModel,
      schema: rankingResponseSchema,
      prompt,
    });

    // Fire-and-forget entity extraction
    import("@/lib/ai/entity-extractor").then(({ extractAndStoreEntities }) => {
      for (const idea of ideas) {
        extractAndStoreEntities(
          `${idea.title}: ${idea.description}. Data: ${idea.existingData}. Category: ${idea.category}.`,
          idea.title.toLowerCase().trim().replace(/\s+/g, "_"),
          idea.title
        ).catch((e) =>
          console.log("Entity extraction failed for", idea.title, e)
        );
      }
    }).catch(() => {});

    return NextResponse.json({ ...object, playbookTips: playbookTipsResult });
  } catch (error) {
    console.error("Rank error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
