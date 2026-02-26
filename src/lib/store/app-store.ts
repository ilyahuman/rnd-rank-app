import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Idea } from "@/lib/schemas/idea";
import type { Constraints } from "@/lib/schemas/constraints";
import type { IdeaScore, PlaybookTip } from "@/lib/schemas/ranking";
import type { Plan } from "@/lib/schemas/plan";
import type { ExperimentCard } from "@/lib/schemas/experiment-card";

import {
  MOCK_IDEAS,
  MOCK_CONSTRAINTS,
  MOCK_RANKINGS,
  MOCK_RANKING_SUMMARY,
  MOCK_PLAYBOOK_TIPS,
  MOCK_PLAN,
  MOCK_CARD_PLAYBOOK_TIPS,
  MOCK_EXPERIMENT_CARDS,
} from "@/lib/mock-data";

interface AppState {
  // Ideas
  ideas: Idea[];
  setIdeas: (ideas: Idea[]) => void;
  addIdea: (idea: Idea) => void;
  removeIdea: (id: string) => void;
  updateIdea: (id: string, updates: Partial<Idea>) => void;

  // Constraints
  constraints: Constraints | null;
  setConstraints: (constraints: Constraints) => void;

  // Rankings
  rankings: IdeaScore[];
  rankingSummary: string;
  playbookTips: PlaybookTip[];
  setRankings: (rankings: IdeaScore[], summary: string, playbookTips?: PlaybookTip[]) => void;

  // Plan
  plan: Plan | null;
  setPlan: (plan: Plan) => void;

  // Experiment Cards
  experimentCards: ExperimentCard[];
  cardPlaybookTips: Record<string, PlaybookTip[]>;
  addExperimentCard: (card: ExperimentCard, tips?: PlaybookTip[]) => void;
  setExperimentCards: (cards: ExperimentCard[]) => void;

  // Timestamps
  constraintsSavedAt: number | null;
  rankedAt: number | null;

  // Staleness tracking
  constraintsChangedSinceRanking: boolean;

  // UI State
  isRanking: boolean;
  setIsRanking: (v: boolean) => void;
  isGeneratingPlan: boolean;
  setIsGeneratingPlan: (v: boolean) => void;

  // Tutorial
  tutorialCollapsed: Record<string, boolean>;
  setTutorialCollapsed: (page: string, collapsed: boolean) => void;
  toursCompleted: Record<string, boolean>;
  markTourCompleted: (page: string) => void;

  // Demo
  loadAllDemoData: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ideas: [],
      setIdeas: (ideas) => set({ ideas }),
      addIdea: (idea) => set((s) => ({ ideas: [...s.ideas, idea] })),
      removeIdea: (id) =>
        set((s) => ({ ideas: s.ideas.filter((i) => i.id !== id) })),
      updateIdea: (id, updates) =>
        set((s) => ({
          ideas: s.ideas.map((i) => (i.id === id ? { ...i, ...updates } : i)),
        })),

      constraints: null,
      setConstraints: (constraints) => set({ constraints, constraintsChangedSinceRanking: true, constraintsSavedAt: Date.now() }),

      rankings: [],
      rankingSummary: "",
      playbookTips: [],
      setRankings: (rankings, summary, playbookTips) =>
        set({ rankings, rankingSummary: summary, playbookTips: playbookTips ?? [], constraintsChangedSinceRanking: false, rankedAt: Date.now() }),

      plan: null,
      setPlan: (plan) => set({ plan }),

      experimentCards: [],
      cardPlaybookTips: {},
      addExperimentCard: (card, tips) =>
        set((s) => ({
          experimentCards: [
            ...s.experimentCards.filter((c) => c.ideaId !== card.ideaId),
            card,
          ],
          cardPlaybookTips: tips
            ? { ...s.cardPlaybookTips, [card.ideaId]: tips }
            : s.cardPlaybookTips,
        })),
      setExperimentCards: (cards) => set({ experimentCards: cards }),

      constraintsSavedAt: null,
      rankedAt: null,

      constraintsChangedSinceRanking: false,

      isRanking: false,
      setIsRanking: (v) => set({ isRanking: v }),
      isGeneratingPlan: false,
      setIsGeneratingPlan: (v) => set({ isGeneratingPlan: v }),

      tutorialCollapsed: {},
      setTutorialCollapsed: (page, collapsed) =>
        set((s) => ({
          tutorialCollapsed: { ...s.tutorialCollapsed, [page]: collapsed },
        })),
      toursCompleted: {},
      markTourCompleted: (page) =>
        set((s) => ({
          toursCompleted: { ...s.toursCompleted, [page]: true },
        })),

      loadAllDemoData: () =>
        set({
          ideas: MOCK_IDEAS,
          constraints: MOCK_CONSTRAINTS,
          rankings: MOCK_RANKINGS,
          rankingSummary: MOCK_RANKING_SUMMARY,
          playbookTips: MOCK_PLAYBOOK_TIPS,
          plan: MOCK_PLAN,
          experimentCards: MOCK_EXPERIMENT_CARDS,
          cardPlaybookTips: MOCK_CARD_PLAYBOOK_TIPS,
          constraintsChangedSinceRanking: false,
          constraintsSavedAt: Date.now(),
          rankedAt: Date.now(),
        }),
    }),
    { name: "rnd-rank-app-store" }
  )
);
