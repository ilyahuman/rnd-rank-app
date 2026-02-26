"use client";

import { useCallback, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/lib/store/app-store";
import { PlanPhaseCard } from "@/components/plan/plan-phase-card";
import { ExperimentCardView } from "@/components/cards/experiment-card-view";
import { tierColors, tierLabels } from "@/lib/schemas/ranking";

import {
  Loader2,
  Play,
  AlertCircle,
  FlaskConical,
  Calendar,
  Sparkles,
  DollarSign,
  Target,
  HelpCircle,
  CheckCircle2,
  FileText,
  BarChart3,
} from "lucide-react";
import { toast } from "sonner";
import { PageTutorial } from "@/components/tutorial/page-tutorial";

export default function PlanPage() {
  const {
    ideas,
    constraints,
    rankings,
    plan,
    setPlan,
    isGeneratingPlan,
    setIsGeneratingPlan,
    experimentCards,
    cardPlaybookTips,
    addExperimentCard,
  } = useAppStore();
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  const ideaMap = new Map(ideas.map((i) => [i.id, i]));
  const scoreMap = new Map(rankings.map((r) => [r.ideaId, r]));

  const generatePlan = useCallback(async () => {
    if (rankings.length === 0) {
      toast.error("Run AI Ranking first.");
      return;
    }
    if (!constraints) {
      toast.error("Set constraints first.");
      return;
    }

    setIsGeneratingPlan(true);
    setError(null);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ideas, constraints, rankings }),
      });

      if (!res.ok) throw new Error(await res.text());

      const data = await res.json();
      if (data && data.phases) {
        setPlan(data);
        toast.success("Plan generated");
      }
    } catch (e) {
      setError((e as Error).message);
      toast.error("Plan generation failed");
    } finally {
      setIsGeneratingPlan(false);
    }
  }, [ideas, constraints, rankings, setPlan, setIsGeneratingPlan]);

  const generateCard = useCallback(
    async (ideaId: string) => {
      const idea = ideaMap.get(ideaId);
      const score = scoreMap.get(ideaId);
      if (!idea || !score) return;

      setGenerating(ideaId);
      try {
        const res = await fetch("/api/experiment-card", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idea, score }),
        });

        if (!res.ok) throw new Error(await res.text());

        const data = await res.json();
        const { playbookTips: tips, ...card } = data;
        addExperimentCard(card, tips);
        setSelectedCard(ideaId);
        toast.success(`Card generated for ${idea.title}`);
      } catch (e) {
        toast.error(`Failed: ${(e as Error).message}`);
      } finally {
        setGenerating(null);
      }
    },
    [ideaMap, scoreMap, addExperimentCard]
  );

  const selectedExperimentCard = experimentCards.find(
    (c) => c.ideaId === selectedCard
  );

  const cardsGenerated = experimentCards.length;
  const topPicks = rankings.filter((r) => r.tier === "top_pick").length;
  const selectedForExec = rankings.filter((r) => r.tier !== "defer").length;

  return (
    <div className="space-y-6">
      <PageTutorial page="/plan" />

      <Tabs defaultValue="plan">
        <TabsList data-tour="plan-tabs">
          <TabsTrigger value="plan" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            30-60-90 Plan
          </TabsTrigger>
          <TabsTrigger data-tour="plan-cards-tab" value="cards" className="gap-1.5">
            <FlaskConical className="h-3.5 w-3.5" />
            Experiment Cards
            {cardsGenerated > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs font-mono">
                {cardsGenerated}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* ── Plan Tab ── */}
        <TabsContent value="plan" className="space-y-6 mt-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                30-60-90 Day Plan
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-[250px] text-xs">
                      A phased execution plan with goals, milestones, team allocation, and go/no-go gates for each 30-day period.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h2>
              <p className="text-sm text-muted-foreground">
                {rankings.length} ranked ideas | {selectedForExec} selected for execution
              </p>
            </div>
            <Button data-tour="plan-generate" onClick={generatePlan} disabled={isGeneratingPlan} size="lg">
              {isGeneratingPlan ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Plan
                </>
              )}
            </Button>
          </div>

          {error && (
            <Card className="border-destructive">
              <CardContent className="flex items-center gap-2 pt-4 text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">{error}</span>
              </CardContent>
            </Card>
          )}

          {plan && (
            <>
              {/* Strategy + stats strip */}
              <div data-tour="plan-strategy" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2 bg-muted/30">
                  <CardContent className="flex gap-4 py-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Target className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">Overall Strategy</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {plan.overallStrategy}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-primary">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-1.5">
                      <DollarSign className="h-3.5 w-3.5" />
                      Total Estimated Cost
                    </CardDescription>
                    <CardTitle className="text-3xl font-bold tabular-nums">
                      ${plan.totalEstimatedCost.toLocaleString()}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{plan.phases.length} phases</span>
                      <span>{topPicks} top picks</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Budget allocation strip */}
              <Card data-tour="plan-budget">
                <CardContent className="py-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-3">
                    Budget Allocation by Phase
                  </p>
                  <div className="flex gap-2">
                    {plan.phases.map((phase) => {
                      const color = phase.phase === "30-day"
                        ? "[&>div]:bg-sky-500"
                        : phase.phase === "60-day"
                          ? "[&>div]:bg-amber-500"
                          : "[&>div]:bg-emerald-500";
                      return (
                        <div key={phase.phase} className="flex-1 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium">
                              {phase.phase === "30-day" ? "Phase 1" : phase.phase === "60-day" ? "Phase 2" : "Phase 3"}
                            </span>
                            <span className="text-muted-foreground font-mono">{phase.budgetAllocationPercent}%</span>
                          </div>
                          <Progress value={phase.budgetAllocationPercent} className={`h-2 ${color}`} />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Phase cards */}
              <div data-tour="plan-phases" className="space-y-4">
                {plan.phases.map((phase) => (
                  <PlanPhaseCard key={phase.phase} phase={phase} />
                ))}
              </div>
            </>
          )}

          {!plan && !isGeneratingPlan && !error && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <Calendar className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">No plan generated yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Click &quot;Generate Plan&quot; to create a phased execution plan.
                    <br />
                    Make sure you&apos;ve run AI Ranking first.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ── Experiment Cards Tab ── */}
        <TabsContent value="cards" className="space-y-6 mt-4">
          {rankings.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <FlaskConical className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">No ranked ideas yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Run AI Ranking first to generate experiment cards.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Stats strip */}
              <div className="grid grid-cols-3 gap-4">
                <Card className="border-l-4 border-l-primary">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-1.5">
                      <BarChart3 className="h-3.5 w-3.5" />
                      Ranked Ideas
                    </CardDescription>
                    <CardTitle className="text-2xl font-bold tabular-nums">
                      {rankings.length}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card className="border-l-4 border-l-emerald-500">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Cards Generated
                    </CardDescription>
                    <CardTitle className="text-2xl font-bold tabular-nums">
                      {cardsGenerated}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card className="border-l-4 border-l-amber-500">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" />
                      Remaining
                    </CardDescription>
                    <CardTitle className="text-2xl font-bold tabular-nums">
                      {rankings.length - cardsGenerated}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Idea list */}
                <div className="space-y-2 lg:col-span-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
                    Select an idea to view or generate its card
                  </p>
                  {rankings.map((r) => {
                    const idea = ideaMap.get(r.ideaId);
                    if (!idea) return null;
                    const hasCard = experimentCards.some((c) => c.ideaId === r.ideaId);
                    const isSelected = selectedCard === r.ideaId;

                    return (
                      <Card
                        key={r.ideaId}
                        className={`cursor-pointer transition-all hover:shadow-sm ${
                          isSelected
                            ? "ring-2 ring-primary bg-primary/5"
                            : ""
                        }`}
                        onClick={() => hasCard && setSelectedCard(r.ideaId)}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">{idea.title}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-muted-foreground font-mono">
                                  {r.compositeScore.toFixed(1)}
                                </span>
                                <Progress
                                  value={r.compositeScore * 10}
                                  className={`h-1 w-12 ${
                                    r.compositeScore >= 7
                                      ? "[&>div]:bg-green-500"
                                      : r.compositeScore >= 5
                                        ? "[&>div]:bg-yellow-500"
                                        : "[&>div]:bg-red-500"
                                  }`}
                                />
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <Badge className={`${tierColors[r.tier]} text-xs`}>
                                {tierLabels[r.tier]}
                              </Badge>
                              {hasCard ? (
                                <Badge variant="outline" className="text-xs gap-1">
                                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                                  Ready
                                </Badge>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="h-6 px-2 text-xs"
                                  disabled={generating === r.ideaId}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    generateCard(r.ideaId);
                                  }}
                                >
                                  {generating === r.ideaId ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <>
                                      <FlaskConical className="mr-1 h-3 w-3" />
                                      Generate
                                    </>
                                  )}
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Card detail */}
                <div className="lg:col-span-2">
                  {selectedExperimentCard ? (
                    <ExperimentCardView
                      card={selectedExperimentCard}
                      playbookTips={selectedCard ? cardPlaybookTips[selectedCard] : undefined}
                    />
                  ) : (
                    <Card className="border-dashed">
                      <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                          <FlaskConical className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">No card selected</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Generate a card for an idea, then click it to view details.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
