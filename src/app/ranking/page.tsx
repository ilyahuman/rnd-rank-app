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
import { useAppStore } from "@/lib/store/app-store";
import { RankingTable } from "@/components/ranking/ranking-table";
import { ScoreRadarChart } from "@/components/ranking/score-radar-chart";
import { tierColors, tierLabels } from "@/lib/schemas/ranking";

import {
  Loader2,
  Play,
  AlertCircle,
  BookOpen,
  Trophy,
  HelpCircle,
  Ban,
  BarChart3,
  Sparkles,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { PageTutorial } from "@/components/tutorial/page-tutorial";

const tierIcons = {
  top_pick: Trophy,
  consider: HelpCircle,
  defer: Ban,
} as const;

const tierBorderColors = {
  top_pick: "border-l-green-500",
  consider: "border-l-yellow-500",
  defer: "border-l-red-500",
} as const;

export default function RankingPage() {
  const { ideas, constraints, rankings, rankingSummary, playbookTips, setRankings, isRanking, setIsRanking, constraintsChangedSinceRanking } =
    useAppStore();
  const [error, setError] = useState<string | null>(null);

  const runRanking = useCallback(async () => {
    if (ideas.length === 0) {
      toast.error("No ideas to rank. Add ideas first.");
      return;
    }
    if (!constraints) {
      toast.error("Set constraints first.");
      return;
    }

    setIsRanking(true);
    setError(null);

    try {
      const res = await fetch("/api/rank", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ideas, constraints }),
      });

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const data = await res.json();
      if (data && data.rankings) {
        setRankings(data.rankings, data.summary ?? "", data.playbookTips ?? []);
        toast.success(`Ranked ${data.rankings.length} ideas`);
      }
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
      toast.error("Ranking failed");
    } finally {
      setIsRanking(false);
    }
  }, [ideas, constraints, setRankings, setIsRanking]);

  const tierCounts = rankings.reduce(
    (acc, r) => {
      acc[r.tier] = (acc[r.tier] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const totalCost = rankings.reduce((sum, r) => sum + r.estimatedCostUsd, 0);
  const avgScore = rankings.length > 0
    ? rankings.reduce((sum, r) => sum + r.compositeScore, 0) / rankings.length
    : 0;

  return (
    <div className="space-y-6">
      <PageTutorial page="/ranking" />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            AI Ranking Results
          </h2>
          <p className="text-sm text-muted-foreground">
            {ideas.length} ideas | {constraints ? "Constraints set" : "No constraints set"}
          </p>
        </div>
        <Button data-tour="ranking-run" onClick={runRanking} disabled={isRanking} size="lg">
          {isRanking ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Scoring...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Run AI Ranking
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

      {constraintsChangedSinceRanking && rankings.length > 0 && (
        <Card className="border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950">
          <CardContent className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <RefreshCw className="h-4 w-4" />
              <span className="text-sm font-medium">Constraints changed since last ranking — results may be outdated</span>
            </div>
            <Button size="sm" variant="outline" onClick={runRanking} disabled={isRanking} className="border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Re-rank
            </Button>
          </CardContent>
        </Card>
      )}

      {rankings.length > 0 && (
        <>
          {/* Tier summary cards */}
          <div data-tour="ranking-tiers" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {(["top_pick", "consider", "defer"] as const).map((tier) => {
              const Icon = tierIcons[tier];
              const count = tierCounts[tier] || 0;
              const pct = rankings.length > 0 ? Math.round((count / rankings.length) * 100) : 0;
              return (
                <Card key={tier} className={`border-l-4 ${tierBorderColors[tier]}`}>
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5" />
                        {tierLabels[tier]}
                      </span>
                      <Badge className={`${tierColors[tier]} text-xs`}>{pct}%</Badge>
                    </CardDescription>
                    <CardTitle className="text-3xl font-bold tabular-nums">{count}</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <Progress
                      value={pct}
                      className={`h-1.5 ${tier === "top_pick" ? "[&>div]:bg-green-500" : tier === "consider" ? "[&>div]:bg-yellow-500" : "[&>div]:bg-red-500"}`}
                    />
                  </CardContent>
                </Card>
              );
            })}

            {/* Overview card */}
            <Card className="border-l-4 border-l-primary">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Overview
                </CardDescription>
                <CardTitle className="text-3xl font-bold tabular-nums">{rankings.length}</CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Avg: {avgScore.toFixed(1)}</span>
                  <span>${totalCost.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Portfolio summary */}
          {rankingSummary && (
            <Card data-tour="ranking-summary" className="bg-muted/30">
              <CardContent className="flex gap-4 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Portfolio Summary</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{rankingSummary}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Radar + Playbook side by side */}
          <div data-tour="ranking-charts" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  Score Comparison (Top 5)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScoreRadarChart />
              </CardContent>
            </Card>

            {playbookTips.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    Best Practice Tips
                  </CardTitle>
                  <CardDescription>From the R&D PoC Playbook</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {playbookTips.map((tip, i) => (
                      <div key={i} className="flex gap-3 text-sm">
                        <Badge variant="outline" className="h-fit shrink-0 text-xs">
                          {tip.section}
                        </Badge>
                        <p className="text-muted-foreground leading-relaxed">{tip.text}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Ranking table */}
          <div data-tour="ranking-table">
            <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
              Detailed Scores
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="max-w-[250px] text-xs">Scores are 1–10. Composite is the weighted average based on your priority weights.</p>
                </TooltipContent>
              </Tooltip>
            </h3>
            <RankingTable />
          </div>
        </>
      )}

      {rankings.length === 0 && !isRanking && !error && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Sparkles className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">No rankings yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Click &quot;Run AI Ranking&quot; to score and rank your ideas.
                <br />
                Make sure you&apos;ve added ideas and set constraints first.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
