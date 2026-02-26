import { z } from "zod";

export const categoryEnum = z.enum([
  "nlp",
  "cv",
  "recommendation",
  "forecasting",
  "optimization",
  "generative_ai",
  "other",
]);

export const dataReadinessEnum = z.enum([
  "none",
  "raw",
  "partial",
  "clean",
  "production",
]);

export const ideaSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: categoryEnum,
  proposedBy: z.string().min(1, "Proposer is required"),
  existingData: z.string().default(""),
  dataReadiness: dataReadinessEnum.default("none"),
});

export type Idea = z.infer<typeof ideaSchema>;
export type Category = z.infer<typeof categoryEnum>;
export type DataReadiness = z.infer<typeof dataReadinessEnum>;

export const categoryLabels: Record<Category, string> = {
  nlp: "NLP",
  cv: "Computer Vision",
  recommendation: "Recommendation",
  forecasting: "Forecasting",
  optimization: "Optimization",
  generative_ai: "Generative AI",
  other: "Other",
};

export const dataReadinessLabels: Record<DataReadiness, string> = {
  none: "None",
  raw: "Raw",
  partial: "Partial",
  clean: "Clean",
  production: "Production",
};
