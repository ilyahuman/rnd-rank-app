import { z } from "zod";

export const nodeTypeEnum = z.enum([
  "Idea",
  "Dataset",
  "Technology",
  "Person",
  "Metric",
  "Risk",
  "Domain",
]);

export const relationshipTypeEnum = z.enum([
  "REQUIRES_DATASET",
  "USES_TECHNOLOGY",
  "PROPOSED_BY",
  "MEASURES",
  "DEPENDS_ON",
  "COMPETES_WITH",
  "RELATED_TO",
  "MITIGATES_RISK",
  "BELONGS_TO_DOMAIN",
]);

export const graphNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: nodeTypeEnum,
  properties: z.record(z.string(), z.any()).optional(),
});

export const graphEdgeSchema = z.object({
  source: z.string(),
  target: z.string(),
  relationship: relationshipTypeEnum,
  weight: z.number().min(0).max(1).default(1),
});

export const graphDataSchema = z.object({
  nodes: z.array(graphNodeSchema),
  edges: z.array(graphEdgeSchema),
});

export type NodeType = z.infer<typeof nodeTypeEnum>;
export type RelationshipType = z.infer<typeof relationshipTypeEnum>;
export type GraphNode = z.infer<typeof graphNodeSchema>;
export type GraphEdge = z.infer<typeof graphEdgeSchema>;
export type GraphData = z.infer<typeof graphDataSchema>;
