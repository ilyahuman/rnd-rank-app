"use client";

import { useCallback, useEffect, useState } from "react";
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
import { GraphViewer } from "@/components/memory/graph-viewer";
import type { GraphNode, GraphEdge } from "@/lib/schemas/memory";
import { useAppStore } from "@/lib/store/app-store";
import {
  Loader2,
  RefreshCw,
  Database,
  GitBranch,
  Brain,
  HelpCircle,
  AlertCircle,
  BookOpen,
  Network,
  Boxes,
} from "lucide-react";
import { PageTutorial } from "@/components/tutorial/page-tutorial";

const NODE_TYPE_COLORS: Record<string, string> = {
  Idea: "bg-blue-100 text-blue-800",
  Dataset: "bg-green-100 text-green-800",
  Technology: "bg-purple-100 text-purple-800",
  Person: "bg-yellow-100 text-yellow-800",
  Metric: "bg-cyan-100 text-cyan-800",
  Risk: "bg-red-100 text-red-800",
  Domain: "bg-pink-100 text-pink-800",
};

const NODE_TYPE_DOT_COLORS: Record<string, string> = {
  Idea: "bg-blue-500",
  Dataset: "bg-green-500",
  Technology: "bg-purple-500",
  Person: "bg-yellow-500",
  Metric: "bg-cyan-500",
  Risk: "bg-red-500",
  Domain: "bg-pink-500",
};

export default function MemoryPage() {
  const ideas = useAppStore((s) => s.ideas);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [stats, setStats] = useState<{
    nodeCount: number;
    edgeCount: number;
    nodesByType: Record<string, number>;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGraph = useCallback(async () => {
    if (ideas.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ideas }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setNodes(data.nodes ?? []);
      setEdges(data.edges ?? []);
      setStats(data.stats ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [ideas]);

  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  const seedPlaybook = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/playbook/seed", { method: "POST" });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      alert(`Seeded: ${data.message}`);
      await fetchGraph();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [fetchGraph]);

  const totalNodes = stats?.nodeCount ?? 0;
  const totalEdges = stats?.edgeCount ?? 0;
  const typeEntries = stats ? Object.entries(stats.nodesByType).sort((a, b) => b[1] - a[1]) : [];
  const topType = typeEntries.length > 0 ? typeEntries[0] : null;

  return (
    <div className="space-y-6">
      <PageTutorial page="/memory" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Knowledge Graph Explorer
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-[280px] text-xs">
                  Entities and relationships are extracted from your ideas during AI ranking and stored in Neo4j. Seed the playbook to add best-practice knowledge.
                </p>
              </TooltipContent>
            </Tooltip>
          </h2>
          <p className="text-sm text-muted-foreground">
            Visualize entities and relationships extracted from your ideas
          </p>
        </div>
        <div className="flex gap-2">
          <Button data-tour="memory-seed" variant="outline" onClick={seedPlaybook} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BookOpen className="mr-2 h-4 w-4" />
            )}
            Seed Playbook
          </Button>
          <Button onClick={fetchGraph} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-2 pt-4 text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm">{error}</span>
          </CardContent>
        </Card>
      )}

      {/* Stats cards */}
      {stats && (
        <div data-tour="memory-stats" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="border-l-4 border-l-primary">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5" />
                Total Nodes
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {totalNodes}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className="border-l-4 border-l-emerald-500">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5" />
                Relationships
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {totalEdges}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <Boxes className="h-3.5 w-3.5" />
                Entity Types
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {typeEntries.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              {topType && (
                <p className="text-xs text-muted-foreground">
                  Most common: {topType[0]} ({topType[1]})
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5" />
                Density
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {totalNodes > 0 ? (totalEdges / totalNodes).toFixed(1) : "0"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              <p className="text-xs text-muted-foreground">
                edges per node
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Node type breakdown */}
      {typeEntries.length > 0 && (
        <Card data-tour="memory-distribution">
          <CardContent className="py-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-3">
              Node Distribution by Type
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {typeEntries.map(([type, count]) => {
                const pct = totalNodes > 0 ? Math.round((count / totalNodes) * 100) : 0;
                const dotColor = NODE_TYPE_DOT_COLORS[type] || "bg-gray-500";
                const barColor = type === "Idea" ? "[&>div]:bg-blue-500"
                  : type === "Dataset" ? "[&>div]:bg-green-500"
                  : type === "Technology" ? "[&>div]:bg-purple-500"
                  : type === "Person" ? "[&>div]:bg-yellow-500"
                  : type === "Metric" ? "[&>div]:bg-cyan-500"
                  : type === "Risk" ? "[&>div]:bg-red-500"
                  : type === "Domain" ? "[&>div]:bg-pink-500"
                  : "[&>div]:bg-gray-500";
                return (
                  <div key={type} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`inline-block h-2.5 w-2.5 rounded-full ${dotColor}`} />
                        <span className="text-sm font-medium">{type}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-mono text-muted-foreground">{count}</span>
                        <Badge variant="secondary" className="text-xs font-mono px-1.5">
                          {pct}%
                        </Badge>
                      </div>
                    </div>
                    <Progress value={pct} className={`h-1.5 ${barColor}`} />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground">Legend:</span>
        {Object.entries(NODE_TYPE_COLORS).map(([type, cls]) => (
          <Badge key={type} className={`${cls} text-xs`}>
            {type}
          </Badge>
        ))}
      </div>

      {/* Graph Visualization */}
      <Card data-tour="memory-graph">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Network className="h-4 w-4 text-muted-foreground" />
            Graph Visualization
          </CardTitle>
          <CardDescription>
            Interactive knowledge graph — drag nodes to explore, scroll to zoom
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GraphViewer nodes={nodes} edges={edges} />
        </CardContent>
      </Card>
    </div>
  );
}
