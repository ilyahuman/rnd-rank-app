"use client";

import { Fragment, useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store/app-store";
import { categoryLabels, dataReadinessLabels } from "@/lib/schemas/idea";
import type { Category, DataReadiness } from "@/lib/schemas/idea";
import { Trash2, ChevronDown, ChevronRight, ChevronLeft, Database, FileText } from "lucide-react";

const PAGE_SIZE = 10;

const categoryColors: Record<Category, string> = {
  nlp: "bg-purple-100 text-purple-800",
  cv: "bg-cyan-100 text-cyan-800",
  recommendation: "bg-blue-100 text-blue-800",
  forecasting: "bg-amber-100 text-amber-800",
  optimization: "bg-emerald-100 text-emerald-800",
  generative_ai: "bg-pink-100 text-pink-800",
  other: "bg-gray-100 text-gray-800",
};

const readinessColors: Record<DataReadiness, string> = {
  none: "bg-gray-100 text-gray-800",
  raw: "bg-red-100 text-red-800",
  partial: "bg-yellow-100 text-yellow-800",
  clean: "bg-green-100 text-green-800",
  production: "bg-blue-100 text-blue-800",
};

const readinessProgress: Record<DataReadiness, number> = {
  none: 0,
  raw: 25,
  partial: 50,
  clean: 75,
  production: 100,
};

const readinessBarColor: Record<DataReadiness, string> = {
  none: "[&>div]:bg-gray-400",
  raw: "[&>div]:bg-red-500",
  partial: "[&>div]:bg-yellow-500",
  clean: "[&>div]:bg-green-500",
  production: "[&>div]:bg-blue-500",
};

export function IdeaTable() {
  const { ideas, removeIdea } = useAppStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(ideas.length / PAGE_SIZE));

  // Clamp page when ideas are deleted from the last page
  useEffect(() => {
    if (page >= totalPages) setPage(totalPages - 1);
  }, [page, totalPages]);

  if (ideas.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <FileText className="h-6 w-6 text-muted-foreground" />
        </div>
        <div>
          <p className="font-medium">No ideas yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Upload a CSV/JSON file or add ideas manually above.
          </p>
        </div>
      </div>
    );
  }

  const pageIdeas = ideas.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[30px]" />
            <TableHead className="w-[200px]">Title</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="w-[130px]">Category</TableHead>
            <TableHead className="w-[120px]">Proposed By</TableHead>
            <TableHead className="w-[130px]">Data Readiness</TableHead>
            <TableHead className="w-[60px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageIdeas.map((idea) => {
            const isExpanded = expandedId === idea.id;
            return (
              <Fragment key={idea.id}>
                <TableRow
                  className="cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : idea.id)}
                >
                  <TableCell className="w-[30px] px-2">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{idea.title}</TableCell>
                  <TableCell className="max-w-[300px] truncate text-sm text-muted-foreground">
                    {idea.description}
                  </TableCell>
                  <TableCell>
                    <Badge className={categoryColors[idea.category]}>
                      {categoryLabels[idea.category]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{idea.proposedBy}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge className={`${readinessColors[idea.dataReadiness]} text-xs`}>
                        {dataReadinessLabels[idea.dataReadiness]}
                      </Badge>
                      <Progress
                        value={readinessProgress[idea.dataReadiness]}
                        className={`h-1 w-16 ${readinessBarColor[idea.dataReadiness]}`}
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeIdea(idea.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </TableCell>
                </TableRow>
                {isExpanded && (
                  <TableRow>
                    <TableCell colSpan={7} className="border-t-0 bg-muted/50 px-6 py-4">
                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                            <FileText className="h-3 w-3" />
                            Description
                          </p>
                          <p className="mt-1 whitespace-pre-wrap leading-relaxed">{idea.description}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                            <Database className="h-3 w-3" />
                            Existing Data
                          </p>
                          <p className="mt-1 leading-relaxed">{idea.existingData || "Not specified"}</p>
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

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t px-4 py-2">
          <span className="text-xs text-muted-foreground">
            {page * PAGE_SIZE + 1}&ndash;{Math.min((page + 1) * PAGE_SIZE, ideas.length)} of {ideas.length} ideas
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              disabled={page === 0}
              onClick={() => { setPage(page - 1); setExpandedId(null); }}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-2 text-xs text-muted-foreground">
              {page + 1} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              disabled={page >= totalPages - 1}
              onClick={() => { setPage(page + 1); setExpandedId(null); }}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
