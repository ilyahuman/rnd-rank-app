"use client";

import { Fragment, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store/app-store";
import { tierLabels, tierColors } from "@/lib/schemas/ranking";
import { ChevronDown, ChevronRight, Users, DollarSign, Clock } from "lucide-react";

const scoreColor = (score: number) => {
  if (score >= 8) return "[&>div]:bg-green-500";
  if (score >= 6) return "[&>div]:bg-yellow-500";
  if (score >= 4) return "[&>div]:bg-orange-500";
  return "[&>div]:bg-red-500";
};

export function RankingTable() {
  const { rankings, ideas } = useAppStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (rankings.length === 0) return null;

  const ideaMap = new Map(ideas.map((i) => [i.id, i]));

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[30px]" />
            <TableHead className="w-[40px]">#</TableHead>
            <TableHead>Idea</TableHead>
            <TableHead className="w-[80px] text-center">Impact</TableHead>
            <TableHead className="w-[80px] text-center">Effort</TableHead>
            <TableHead className="w-[80px] text-center">Risk</TableHead>
            <TableHead className="w-[80px] text-center">Data</TableHead>
            <TableHead className="w-[100px] text-center">Score</TableHead>
            <TableHead className="w-[90px]">Tier</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rankings.map((r, i) => {
            const idea = ideaMap.get(r.ideaId);
            const isExpanded = expandedId === r.ideaId;
            return (
              <Fragment key={r.ideaId}>
                <TableRow
                  className="cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : r.ideaId)}
                >
                  <TableCell className="w-[30px] px-2">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {i + 1}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-sm">
                      {idea?.title ?? r.ideaId}
                    </p>
                  </TableCell>
                  {(["impact", "effort", "risk", "dataReadiness"] as const).map((dim) => (
                    <TableCell key={dim} className="text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className="font-mono text-sm font-medium">{r.scores[dim]}</span>
                        <Progress value={r.scores[dim] * 10} className={`h-1 w-10 ${scoreColor(r.scores[dim])}`} />
                      </div>
                    </TableCell>
                  ))}
                  <TableCell className="text-center">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                      {r.compositeScore.toFixed(1)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge className={tierColors[r.tier]}>
                      {tierLabels[r.tier]}
                    </Badge>
                  </TableCell>
                </TableRow>
                {isExpanded && (
                  <TableRow>
                    <TableCell colSpan={9} className="border-t-0 bg-muted/50 px-6 py-4">
                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">AI Rationale</p>
                          <p className="mt-1 leading-relaxed">{r.rationale}</p>
                        </div>
                        <div className="flex gap-6">
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <DollarSign className="h-3.5 w-3.5" />
                            <span className="font-mono">${r.estimatedCostUsd.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            <span className="font-mono">{r.estimatedWeeks} weeks</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Users className="h-3.5 w-3.5" />
                            <span className="font-mono">{r.estimatedTeamSize} people</span>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
