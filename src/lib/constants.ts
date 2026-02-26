export const STEPS = [
  { number: 1, label: "Ideas & Constraints", href: "/ideas", description: "Upload ideas & set budget/team" },
  { number: 2, label: "Ranking", href: "/ranking", description: "AI-powered scoring" },
  { number: 3, label: "Plan & Cards", href: "/plan", description: "30-60-90 plan & experiment cards" },
  { number: 4, label: "Memory", href: "/memory", description: "Knowledge graph" },
] as const;

export const DEFAULT_CONSTRAINTS = {
  totalBudgetUsd: 100000,
  teamSize: 5,
  timelineWeeks: 12,
  riskTolerance: "medium" as const,
  priorityWeights: {
    impact: 0.35,
    effort: 0.25,
    risk: 0.2,
    dataReadiness: 0.2,
  },
};
