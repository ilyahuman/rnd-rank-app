"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { GraphNode, GraphEdge } from "@/lib/schemas/memory";
import { Network } from "lucide-react";

// Dynamic import to avoid SSR issues
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
});

const NODE_COLORS: Record<string, string> = {
  Idea: "#0284c7",
  Dataset: "#16a34a",
  Technology: "#9333ea",
  Person: "#ca8a04",
  Metric: "#0891b2",
  Risk: "#dc2626",
  Domain: "#e11d48",
};

interface GraphViewerProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

interface ForceNode {
  id: string;
  label: string;
  type: string;
  color: string;
  val: number;
  x?: number;
  y?: number;
}

interface ForceLink {
  source: string;
  target: string;
  label: string;
}

export function GraphViewer({ nodes, edges }: GraphViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });

  useEffect(() => {
    if (containerRef.current) {
      const obs = new ResizeObserver((entries) => {
        const { width, height } = entries[0].contentRect;
        setDimensions({ width, height: Math.max(height, 400) });
      });
      obs.observe(containerRef.current);
      return () => obs.disconnect();
    }
  }, []);

  const graphData = {
    nodes: nodes.map((n) => ({
      id: n.id,
      label: n.label,
      type: n.type,
      color: NODE_COLORS[n.type] || "#6b7280",
      val: n.type === "Idea" ? 8 : 4,
    })) as ForceNode[],
    links: edges
      .filter((e) => {
        const nodeIds = new Set(nodes.map((n) => n.id));
        return nodeIds.has(e.source) && nodeIds.has(e.target);
      })
      .map((e) => ({
        source: e.source,
        target: e.target,
        label: e.relationship.replace(/_/g, " "),
      })) as ForceLink[],
  };

  const nodeCanvasObject = useCallback(
    (node: ForceNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const label = node.label;
      const fontSize = Math.max(12 / globalScale, 2);
      ctx.font = `${fontSize}px Sans-Serif`;

      // Node circle with glow
      const r = Math.sqrt(node.val) * 2;
      ctx.beginPath();
      ctx.arc(node.x ?? 0, node.y ?? 0, r + 1, 0, 2 * Math.PI);
      ctx.fillStyle = node.color + "30";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(node.x ?? 0, node.y ?? 0, r, 0, 2 * Math.PI);
      ctx.fillStyle = node.color;
      ctx.fill();

      // White border
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1 / globalScale;
      ctx.stroke();

      // Label
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#1f2937";
      ctx.fillText(label, node.x ?? 0, (node.y ?? 0) + r + fontSize);
    },
    []
  );

  if (nodes.length === 0) {
    return (
      <div className="flex h-[500px] flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Network className="h-6 w-6 text-muted-foreground" />
        </div>
        <div>
          <p className="font-medium">No graph data yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Upload ideas and run AI Ranking to populate the knowledge graph.
            <br />
            Or click &quot;Seed Playbook&quot; to add best-practice knowledge.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="h-[500px] rounded-lg border bg-muted/20">
      <ForceGraph2D
        graphData={graphData}
        width={dimensions.width}
        height={dimensions.height}
        nodeCanvasObject={nodeCanvasObject as never}
        linkDirectionalArrowLength={4}
        linkDirectionalArrowRelPos={1}
        linkLabel={(link: Record<string, unknown>) => (link as unknown as ForceLink).label}
        linkColor={() => "#94a3b8"}
        linkWidth={1.5}
        enableZoomInteraction={true}
        enablePanInteraction={true}
        cooldownTicks={100}
      />
    </div>
  );
}
