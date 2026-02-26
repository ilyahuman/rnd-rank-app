export interface TourStep {
  element: string;
  title: string;
  description: string;
}

export const tourSteps: Record<string, TourStep[]> = {
  "/ideas": [
    {
      element: '[data-tour="ideas-stats"]',
      title: "Summary Stats",
      description:
        "A live overview of your idea portfolio — total ideas, categories, data readiness, and unique contributors.",
    },
    {
      element: '[data-tour="ideas-upload"]',
      title: "Upload Ideas",
      description:
        "Drag & drop a CSV or JSON file to bulk-import ideas. The parser validates columns and shows errors inline.",
    },
    {
      element: '[data-tour="ideas-add"]',
      title: "Add Idea Manually",
      description:
        "Click here to open a form where you can add a single idea with title, description, category, and data readiness.",
    },
    {
      element: '[data-tour="ideas-table"]',
      title: "Ideas Table",
      description:
        "All your ideas in one place. Click a row to expand details. Use the edit and delete actions on each row.",
    },
    {
      element: '[data-tour="ideas-constraints"]',
      title: "Constraints",
      description:
        "Set your budget, team size, timeline, risk tolerance, and priority weights. These shape how the AI ranks ideas.",
    },
  ],
  "/ranking": [
    {
      element: '[data-tour="ranking-run"]',
      title: "Run AI Ranking",
      description:
        "Click this button to send your ideas and constraints to the AI. It scores each idea on 4 axes and assigns tiers.",
    },
    {
      element: '[data-tour="ranking-tiers"]',
      title: "Tier Cards",
      description:
        "Quick summary of how many ideas fall into each tier — Top Pick (green), Consider (yellow), and Defer (red).",
    },
    {
      element: '[data-tour="ranking-summary"]',
      title: "Portfolio Summary",
      description:
        "An AI-generated narrative summarizing your portfolio's strengths, gaps, and recommended focus areas.",
    },
    {
      element: '[data-tour="ranking-charts"]',
      title: "Radar Chart & Playbook Tips",
      description:
        "The radar chart compares your top 5 ideas across all scoring axes. Playbook tips offer best-practice advice.",
    },
    {
      element: '[data-tour="ranking-table"]',
      title: "Detailed Scores",
      description:
        "Full breakdown of every idea's scores, composite ranking, estimated cost, and assigned tier.",
    },
  ],
  "/plan": [
    {
      element: '[data-tour="plan-tabs"]',
      title: "Plan & Cards Tabs",
      description:
        "Two views: the 30-60-90 Day Plan for phased execution, and Experiment Cards for per-idea deep dives.",
    },
    {
      element: '[data-tour="plan-generate"]',
      title: "Generate Plan",
      description:
        "Click to generate a phased execution plan. The AI considers your rankings, constraints, and budget to produce actionable milestones.",
    },
    {
      element: '[data-tour="plan-strategy"]',
      title: "Strategy & Cost",
      description:
        "The overall strategy narrative and total estimated cost for executing the selected ideas across all phases.",
    },
    {
      element: '[data-tour="plan-budget"]',
      title: "Budget Allocation",
      description:
        "Visual breakdown of how the budget is distributed across the 30, 60, and 90-day phases.",
    },
    {
      element: '[data-tour="plan-phases"]',
      title: "Phase Cards",
      description:
        "Each phase card shows goals, milestones, team allocation, and go/no-go gate criteria for that 30-day period.",
    },
    {
      element: '[data-tour="plan-cards-tab"]',
      title: "Experiment Cards Tab",
      description:
        "Switch to this tab to generate per-idea experiment cards with hypotheses, datasets, metrics, and decision criteria.",
    },
  ],
  "/memory": [
    {
      element: '[data-tour="memory-seed"]',
      title: "Seed Playbook",
      description:
        "Initialize the knowledge graph with best-practice playbook data. This creates schema nodes and embeds playbook chunks for RAG.",
    },
    {
      element: '[data-tour="memory-stats"]',
      title: "Graph Stats",
      description:
        "Overview metrics — total nodes, relationships, entity types, and graph density (edges per node).",
    },
    {
      element: '[data-tour="memory-distribution"]',
      title: "Node Distribution",
      description:
        "Breakdown of nodes by entity type (Idea, Dataset, Technology, Person, etc.) with percentage bars.",
    },
    {
      element: '[data-tour="memory-graph"]',
      title: "Graph Viewer",
      description:
        "Interactive force-directed graph. Drag nodes to explore, scroll to zoom, and hover for entity details.",
    },
  ],
};
