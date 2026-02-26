import { z } from "zod";

export const experimentCardSchema = z.object({
  ideaId: z.string(),
  ideaTitle: z.string(),
  problemStatement: z.string(),
  hypothesis: z.string().describe('Format: "If X, then Y, because Z"'),
  dataset: z.object({
    description: z.string(),
    source: z.string(),
    estimatedSize: z.string(),
    readinessActions: z.array(z.string()),
  }),
  methodology: z.array(z.string()),
  successMetrics: z.array(
    z.object({
      name: z.string(),
      target: z.string(),
      measurement: z.string(),
    })
  ),
  goNoGoCriteria: z.object({
    go: z.array(z.string()),
    noGo: z.array(z.string()),
    pivotOptions: z.array(z.string()),
  }),
});

export type ExperimentCard = z.infer<typeof experimentCardSchema>;
