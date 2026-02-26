import { generateObject } from "ai";
import { z } from "zod";
import { scoringModel } from "./openai";
import { upsertNode, upsertEdge } from "@/lib/neo4j/graph-store";
import type { NodeType, RelationshipType } from "@/lib/schemas/memory";

const extractionSchema = z.object({
  entities: z.array(
    z.object({
      label: z.string(),
      type: z.enum(["Dataset", "Technology", "Person", "Metric", "Risk", "Domain"]),
    })
  ),
  relationships: z.array(
    z.object({
      sourceLabel: z.string(),
      targetLabel: z.string(),
      relationship: z.enum([
        "REQUIRES_DATASET",
        "USES_TECHNOLOGY",
        "PROPOSED_BY",
        "MEASURES",
        "DEPENDS_ON",
        "COMPETES_WITH",
        "RELATED_TO",
        "MITIGATES_RISK",
        "BELONGS_TO_DOMAIN",
      ]),
    })
  ),
});

export async function extractAndStoreEntities(
  text: string,
  ideaId: string,
  ideaLabel: string
) {
  // Skip extraction in mock mode
  if (process.env.MOCK_AI === "true") {
    return null;
  }

  try {
    const { object } = await generateObject({
      model: scoringModel,
      schema: extractionSchema,
      prompt: `Extract entities and relationships from this R&D context. The main idea is "${ideaLabel}" (id: ${ideaId}).

Text:
${text}

Extract:
- Datasets mentioned or required
- Technologies/frameworks/models mentioned
- People mentioned
- Metrics/KPIs mentioned
- Risks identified
- Domains/fields mentioned

For relationships, connect entities to the idea "${ideaLabel}" or to each other using the available relationship types.`,
    });

    // Ensure the idea node exists
    await upsertNode({ label: ideaLabel, type: "Idea" as NodeType });

    // Upsert extracted entities
    for (const entity of object.entities) {
      await upsertNode({
        label: entity.label,
        type: entity.type as NodeType,
      });
    }

    // Upsert relationships
    for (const rel of object.relationships) {
      const sourceId = rel.sourceLabel.toLowerCase().trim().replace(/\s+/g, "_");
      const targetId = rel.targetLabel.toLowerCase().trim().replace(/\s+/g, "_");
      await upsertEdge({
        sourceId,
        targetId,
        relationship: rel.relationship as RelationshipType,
      });
    }

    return object;
  } catch (error) {
    console.error("Entity extraction error:", error);
    return null;
  }
}
