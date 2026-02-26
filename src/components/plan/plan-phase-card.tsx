"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { PlanPhase } from "@/lib/schemas/plan";
import { CheckCircle, AlertTriangle, Target, Users, Milestone, ShieldCheck, Package } from "lucide-react";

const phaseColors: Record<string, string> = {
  "30-day": "border-l-sky-500",
  "60-day": "border-l-amber-500",
  "90-day": "border-l-emerald-500",
};

const phaseBadgeColors: Record<string, string> = {
  "30-day": "bg-sky-100 text-sky-800",
  "60-day": "bg-amber-100 text-amber-800",
  "90-day": "bg-emerald-100 text-emerald-800",
};

const phaseLabels: Record<string, string> = {
  "30-day": "Phase 1: Foundation (Days 1-30)",
  "60-day": "Phase 2: Iteration (Days 31-60)",
  "90-day": "Phase 3: Validation (Days 61-90)",
};

const phaseNumbers: Record<string, string> = {
  "30-day": "1",
  "60-day": "2",
  "90-day": "3",
};

export function PlanPhaseCard({ phase }: { phase: PlanPhase }) {
  return (
    <Card className={`border-l-4 ${phaseColors[phase.phase]}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${phaseBadgeColors[phase.phase]}`}>
              {phaseNumbers[phase.phase]}
            </div>
            <CardTitle className="text-base">{phaseLabels[phase.phase]}</CardTitle>
          </div>
          <Badge variant="outline" className="font-mono text-xs">
            {phase.budgetAllocationPercent}% budget
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Goals */}
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Target className="h-4 w-4 text-sky-600" />
            Goals
          </div>
          <ul className="ml-6 list-disc space-y-1 text-sm text-muted-foreground">
            {phase.goals.map((g, i) => (
              <li key={i}>{g}</li>
            ))}
          </ul>
        </div>

        <Separator />

        {/* Milestones */}
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Milestone className="h-4 w-4 text-emerald-600" />
            Milestones
          </div>
          <div className="ml-6 space-y-2">
            {phase.milestones.map((m, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-3.5 w-3.5 mt-0.5 text-emerald-500 shrink-0" />
                <span>{m}</span>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Deliverables */}
        {phase.deliverables && phase.deliverables.length > 0 && (
          <>
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <Package className="h-4 w-4 text-violet-600" />
                Deliverables
              </div>
              <ul className="ml-6 list-disc space-y-1 text-sm text-muted-foreground">
                {phase.deliverables.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>

            <Separator />
          </>
        )}

        {/* Team */}
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Users className="h-4 w-4 text-blue-600" />
            Team Allocation
          </div>
          <div className="flex flex-wrap gap-2">
            {phase.teamAllocation.map((t, i) => (
              <Badge key={i} variant="secondary" className="gap-1">
                <span className="font-mono font-bold">{t.count}x</span> {t.role}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* Key Risks */}
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Key Risks
          </div>
          <div className="ml-6 space-y-2">
            {phase.keyRisks.map((r, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <AlertTriangle className="h-3.5 w-3.5 mt-0.5 text-amber-400 shrink-0" />
                <span>{r}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Go/No-Go Gate */}
        <div className="rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">Go/No-Go Gate</p>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{phase.goNoGoGate}</p>
        </div>
      </CardContent>
    </Card>
  );
}
