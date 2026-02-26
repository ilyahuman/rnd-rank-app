import {
  Lightbulb,
  BarChart3,
  Calendar,
  Brain,
  Upload,
  PlusCircle,
  Table,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  PieChart,
  Radar,
  ListOrdered,
  FileText,
  FlaskConical,
  Target,
  DollarSign,
  Gauge,
  Layers,
  BookOpen,
  Database,
  Network,
  Boxes,
  type LucideIcon,
} from "lucide-react";

export interface TutorialFeature {
  icon: LucideIcon;
  text: string;
}

export interface TutorialContent {
  icon: LucideIcon;
  title: string;
  description: string;
  features: TutorialFeature[];
  stepNumber: number;
  totalSteps: number;
  nextPage?: { label: string; href: string };
}

export const tutorialContent: Record<string, TutorialContent> = {
  "/ideas": {
    icon: Lightbulb,
    title: "Ideas & Constraints",
    description:
      "This is your starting point. Upload or manually add R&D PoC ideas, then configure the constraints that the AI will use to rank them.",
    features: [
      { icon: Upload, text: "Upload ideas via CSV or JSON file" },
      { icon: PlusCircle, text: "Add ideas manually with full details" },
      { icon: Table, text: "Review and edit ideas in an interactive table" },
      { icon: SlidersHorizontal, text: "Set budget, team size, timeline, and priority weights" },
    ],
    stepNumber: 1,
    totalSteps: 4,
    nextPage: { label: "Ranking", href: "/ranking" },
  },
  "/ranking": {
    icon: BarChart3,
    title: "AI Ranking",
    description:
      "The AI scores each idea on four axes — impact, effort, risk, and data readiness — then assigns tiers (Top Pick, Consider, Defer) with actionable playbook tips.",
    features: [
      { icon: Sparkles, text: "One-click AI scoring powered by GPT-4o" },
      { icon: Trophy, text: "Tier assignments: Top Pick, Consider, or Defer" },
      { icon: Radar, text: "Radar chart comparing top ideas across axes" },
      { icon: BookOpen, text: "Best-practice tips from the R&D PoC Playbook" },
      { icon: ListOrdered, text: "Detailed score breakdown in sortable table" },
    ],
    stepNumber: 2,
    totalSteps: 4,
    nextPage: { label: "Plan", href: "/plan" },
  },
  "/plan": {
    icon: Calendar,
    title: "Execution Plan & Experiment Cards",
    description:
      "Generate a phased 30-60-90 day execution plan with go/no-go gates, then create per-idea experiment cards with hypotheses and success metrics.",
    features: [
      { icon: Target, text: "Overall strategy + phased milestones" },
      { icon: DollarSign, text: "Budget allocation across phases" },
      { icon: Gauge, text: "Go/no-go gate criteria per phase" },
      { icon: FlaskConical, text: "Per-idea experiment cards with hypotheses" },
      { icon: Layers, text: "Success metrics and dataset requirements" },
    ],
    stepNumber: 3,
    totalSteps: 4,
    nextPage: { label: "Memory", href: "/memory" },
  },
  "/memory": {
    icon: Brain,
    title: "Knowledge Graph",
    description:
      "Explore the Neo4j knowledge graph where entities (technologies, datasets, people, risks) are automatically extracted from your ranked ideas.",
    features: [
      { icon: BookOpen, text: "Seed the playbook to add best-practice knowledge" },
      { icon: Database, text: "Entity stats: nodes, edges, types, density" },
      { icon: Boxes, text: "Node distribution breakdown by entity type" },
      { icon: Network, text: "Interactive force-directed graph visualization" },
    ],
    stepNumber: 4,
    totalSteps: 4,
  },
};
