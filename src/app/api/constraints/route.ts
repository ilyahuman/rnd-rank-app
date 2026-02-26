import { NextRequest, NextResponse } from "next/server";
import { constraintsSchema } from "@/lib/schemas/constraints";

let savedConstraints: ReturnType<typeof constraintsSchema.parse> | null = null;

export async function GET() {
  return NextResponse.json(savedConstraints);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const result = constraintsSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  savedConstraints = result.data;
  return NextResponse.json(savedConstraints);
}
