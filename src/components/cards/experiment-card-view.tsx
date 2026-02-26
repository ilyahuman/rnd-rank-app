"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { ExperimentCard } from "@/lib/schemas/experiment-card";
import type { PlaybookTip } from "@/lib/schemas/ranking";
import {
  Beaker,
  Target,
  Database,
  ListChecks,
  BarChart3,
  CircleCheck,
  CircleX,
  ArrowRightLeft,
  BookOpen,
  Lightbulb,
} from "lucide-react";

export function ExperimentCardView({ card, playbookTips }: { card: ExperimentCard; playbookTips?: PlaybookTip[] }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <Beaker className="h-4 w-4 text-primary" />
            </div>
            {card.ideaTitle}
          </CardTitle>
          <CardDescription>Experiment Card</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Problem Statement */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Target className="h-4 w-4 text-red-500" />
              Problem Statement
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {card.problemStatement}
            </p>
          </div>

          <Separator />

          {/* Hypothesis */}
          <div className="rounded-lg border-2 border-dashed border-sky-300 bg-sky-50 p-4 dark:border-sky-700 dark:bg-sky-950">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Lightbulb className="h-4 w-4 text-sky-600" />
              Hypothesis
            </h3>
            <p className="text-sm italic leading-relaxed">&quot;{card.hypothesis}&quot;</p>
          </div>

          <Separator />

          {/* Dataset */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Database className="h-4 w-4 text-emerald-600" />
              Dataset
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">Description</p>
                <p className="text-sm">{card.dataset.description}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">Source</p>
                <p className="text-sm">{card.dataset.source}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">Estimated Size</p>
                <p className="text-sm font-mono">{card.dataset.estimatedSize}</p>
              </div>
            </div>
            {card.dataset.readinessActions.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1.5">Readiness Actions</p>
                <div className="space-y-1.5">
                  {card.dataset.readinessActions.map((a, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CircleCheck className="h-3.5 w-3.5 mt-0.5 text-emerald-500 shrink-0" />
                      <span>{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Methodology */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <ListChecks className="h-4 w-4 text-blue-600" />
              Methodology
            </h3>
            <div className="space-y-2">
              {card.methodology.map((step, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </div>
                  <p className="text-muted-foreground pt-0.5">{step}</p>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Success Metrics */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <BarChart3 className="h-4 w-4 text-amber-600" />
              Success Metrics
            </h3>
            <div className="grid gap-2">
              {card.successMetrics.map((m, i) => (
                <div key={i} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{m.name}</p>
                    <Badge variant="secondary" className="font-mono text-xs">{m.target}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Measurement: {m.measurement}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Go/No-Go Criteria */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border-2 border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950">
              <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-300">
                <CircleCheck className="h-4 w-4" />
                Go Criteria
              </h4>
              <ul className="space-y-1.5 text-sm text-green-600 dark:text-green-400">
                {card.goNoGoCriteria.go.map((c, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="mt-1 text-xs">&#x2713;</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border-2 border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950">
              <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-300">
                <CircleX className="h-4 w-4" />
                No-Go Criteria
              </h4>
              <ul className="space-y-1.5 text-sm text-red-600 dark:text-red-400">
                {card.goNoGoCriteria.noGo.map((c, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="mt-1 text-xs">&#x2717;</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border-2 border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
              <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
                <ArrowRightLeft className="h-4 w-4" />
                Pivot Options
              </h4>
              <ul className="space-y-1.5 text-sm text-amber-600 dark:text-amber-400">
                {card.goNoGoCriteria.pivotOptions.map((c, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="mt-1 text-xs">&#x21C4;</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Playbook Tips */}
          {playbookTips && playbookTips.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <BookOpen className="h-4 w-4 text-purple-600" />
                  Playbook Tips
                </h3>
                <div className="space-y-2">
                  {playbookTips.map((tip, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <Badge variant="outline" className="h-fit shrink-0 text-xs">
                        {tip.section}
                      </Badge>
                      <p className="text-muted-foreground leading-relaxed">{tip.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
