import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { query, topK } = await request.json();

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query string is required" },
        { status: 400 }
      );
    }

    // Mock mode — return empty tips
    if (process.env.MOCK_AI === "true") {
      return NextResponse.json({ tips: [] });
    }

    const { queryPlaybook } = await import("@/lib/neo4j/vector-store");
    const tips = await queryPlaybook(query, topK ?? 5);

    return NextResponse.json({ tips });
  } catch (error) {
    console.error("Playbook query error:", error);
    return NextResponse.json({ tips: [] });
  }
}
