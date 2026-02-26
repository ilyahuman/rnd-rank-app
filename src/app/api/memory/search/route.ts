import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { ideaId, ideaIds } = await request.json();

    // Pure mock mode — return empty context (hybrid mode uses real Neo4j)
    if (process.env.MOCK_AI === "true" && process.env.USE_NEO4J !== "true") {
      return NextResponse.json({ context: "" });
    }

    const { getGraphContextForIdea, getGraphContextForIdeas } = await import(
      "@/lib/neo4j/graph-context"
    );

    if (ideaIds && Array.isArray(ideaIds)) {
      const context = await getGraphContextForIdeas(ideaIds);
      return NextResponse.json({ context });
    }

    if (ideaId) {
      const context = await getGraphContextForIdea(ideaId);
      return NextResponse.json({ context });
    }

    return NextResponse.json(
      { error: "ideaId or ideaIds is required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Memory search error:", error);
    return NextResponse.json({ context: "" });
  }
}
