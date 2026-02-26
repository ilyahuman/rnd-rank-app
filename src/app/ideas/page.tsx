"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IdeaUploadForm } from "@/components/ideas/idea-upload-form";
import { IdeaDialog } from "@/components/ideas/idea-dialog";
import { IdeaTable } from "@/components/ideas/idea-table";
import { ConstraintsForm } from "@/components/constraints/constraints-form";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "@/components/ui/button";
import {
  Lightbulb,
  Trash2,
  HelpCircle,
  Layers,
  Database,
  Users,
} from "lucide-react";
import { PageTutorial } from "@/components/tutorial/page-tutorial";

export default function IdeasPage() {
  const { ideas, setIdeas } = useAppStore();

  const categoryCounts = ideas.reduce(
    (acc, idea) => {
      acc[idea.category] = (acc[idea.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const readinessCounts = ideas.reduce(
    (acc, idea) => {
      acc[idea.dataReadiness] = (acc[idea.dataReadiness] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const uniqueProposers = new Set(ideas.map((i) => i.proposedBy)).size;

  return (
    <div className="space-y-6">
      <PageTutorial page="/ideas" />

      {/* Summary strip */}
      {ideas.length > 0 && (
        <div data-tour="ideas-stats" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="border-l-4 border-l-primary">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <Lightbulb className="h-3.5 w-3.5" />
                Total Ideas
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {ideas.length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" />
                Categories
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {Object.keys(categoryCounts).length}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              <p className="text-xs text-muted-foreground truncate">
                {Object.entries(categoryCounts)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 3)
                  .map(([k, v]) => `${k} (${v})`)
                  .join(", ")}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5" />
                Data Ready
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {(readinessCounts["clean"] || 0) +
                  (readinessCounts["production"] || 0)}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              <p className="text-xs text-muted-foreground">
                of {ideas.length} have clean or production data
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Contributors
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {uniqueProposers}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              <p className="text-xs text-muted-foreground">
                unique proposers
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Ideas card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                PoC Ideas
                {ideas.length > 0 && (
                  <Badge variant="secondary" className="font-mono text-xs">
                    {ideas.length}
                  </Badge>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-[250px] text-xs">
                      Upload a CSV/JSON file or add ideas manually. Click any row to expand details.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </CardTitle>
              <CardDescription>
                Upload ideas via file or add them one by one
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {ideas.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIdeas([])}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="mr-2 h-3 w-3" />
                  Clear All
                </Button>
              )}
              <div data-tour="ideas-add">
                <IdeaDialog />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div data-tour="ideas-upload">
            <IdeaUploadForm />
          </div>
          <Separator />
          <div data-tour="ideas-table">
            <IdeaTable />
          </div>
        </CardContent>
      </Card>

      <div data-tour="ideas-constraints">
        <ConstraintsForm />
      </div>
    </div>
  );
}
