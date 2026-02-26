import { NextRequest, NextResponse } from "next/server";
import { generateMockGraphData } from "@/lib/ai/mock-responses";
import { ideaSchema } from "@/lib/schemas/idea";
import { z } from "zod";
import type { GraphNode } from "@/lib/schemas/memory";

const EMPTY_GRAPH = {
  nodes: [],
  edges: [],
  stats: { nodeCount: 0, edgeCount: 0, nodesByType: {} },
};

function buildStats(nodes: GraphNode[], edgeCount: number) {
  const nodesByType: Record<string, number> = {};
  for (const n of nodes) {
    nodesByType[n.type] = (nodesByType[n.type] ?? 0) + 1;
  }
  return { nodeCount: nodes.length, edgeCount, nodesByType };
}

// POST — accepts ideas in body, returns dynamic graph in mock mode
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const ideas = z.array(ideaSchema).parse(body.ideas ?? []);

    if (process.env.MOCK_AI === "true" && process.env.USE_NEO4J !== "true") {
      const { nodes, edges } = generateMockGraphData(ideas);
      return NextResponse.json({
        nodes,
        edges,
        stats: buildStats(nodes, edges.length),
      });
    }

    // Real or hybrid mode — query Neo4j
    const { getAllNodes, getAllEdges, getGraphStats } = await import(
      "@/lib/neo4j/graph-store"
    );
    const [nodes, edges, stats] = await Promise.all([
      getAllNodes(),
      getAllEdges(),
      getGraphStats(),
    ]);
    return NextResponse.json({ nodes, edges, stats });
  } catch (error) {
    console.error("Memory POST error:", error);
    return NextResponse.json(EMPTY_GRAPH);
  }
}

// GET — fallback (real/hybrid mode reads from Neo4j, pure mock returns empty)
export async function GET() {
  if (process.env.MOCK_AI === "true" && process.env.USE_NEO4J !== "true") {
    return NextResponse.json(EMPTY_GRAPH);
  }

  try {
    const { getAllNodes, getAllEdges, getGraphStats } = await import(
      "@/lib/neo4j/graph-store"
    );
    const [nodes, edges, stats] = await Promise.all([
      getAllNodes(),
      getAllEdges(),
      getGraphStats(),
    ]);
    return NextResponse.json({ nodes, edges, stats });
  } catch (error) {
    console.error("Memory GET error:", error);
    return NextResponse.json(EMPTY_GRAPH);
  }
}

export async function DELETE(request: NextRequest) {
  if (process.env.MOCK_AI === "true" && process.env.USE_NEO4J !== "true") {
    return NextResponse.json({ success: true });
  }

  try {
    const { deleteNode } = await import("@/lib/neo4j/graph-store");
    const { id } = await request.json();
    await deleteNode(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Memory DELETE error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
