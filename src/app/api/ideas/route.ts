import { NextRequest, NextResponse } from "next/server";
import { ideaSchema } from "@/lib/schemas/idea";
import { z } from "zod";

// In-memory store (replaced by client-side Zustand, but keep for potential server-side use)
const ideas = new Map<string, z.infer<typeof ideaSchema>>();

export async function GET() {
  return NextResponse.json(Array.from(ideas.values()));
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  // Accept single idea or array
  const items = Array.isArray(body) ? body : [body];
  const parsed: z.infer<typeof ideaSchema>[] = [];

  for (const item of items) {
    const result = ideaSchema.safeParse(item);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 400 }
      );
    }
    parsed.push(result.data);
  }

  for (const idea of parsed) {
    ideas.set(idea.id, idea);
  }

  return NextResponse.json(parsed, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const { id } = await request.json();
  ideas.delete(id);
  return NextResponse.json({ success: true });
}
