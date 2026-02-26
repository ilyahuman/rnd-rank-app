import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

export async function POST() {
  // Pure mock mode — skip seeding entirely
  if (process.env.MOCK_AI === "true" && process.env.USE_NEO4J !== "true") {
    return NextResponse.json({
      success: true,
      chunksStored: 0,
      message: "Mock mode — Neo4j seeding skipped",
    });
  }

  try {
    const { seedNeo4j } = await import("@/lib/neo4j/seed");

    // Step 1: Seed Neo4j schema (constraints + indexes)
    await seedNeo4j();

    // Step 2: Load and chunk playbook
    const playbookPath = join(process.cwd(), "src/data/playbook.md");
    const markdown = readFileSync(playbookPath, "utf-8");

    const { chunkPlaybook } = await import("@/lib/neo4j/playbook-loader");
    const chunks = chunkPlaybook(markdown);

    // Step 3: Store chunks — with or without embeddings
    if (process.env.MOCK_AI === "true") {
      // Hybrid mode: store text chunks without embeddings (no OpenAI needed)
      const { storeChunksWithoutEmbeddings } = await import(
        "@/lib/neo4j/playbook-loader"
      );
      const count = await storeChunksWithoutEmbeddings(chunks);
      return NextResponse.json({
        success: true,
        chunksStored: count,
        message: `Seeded Neo4j schema and stored ${count} playbook chunks (no embeddings — hybrid mode)`,
      });
    }

    // Real mode: embed and store chunks with OpenAI embeddings
    const { embedAndStoreChunks } = await import(
      "@/lib/neo4j/playbook-loader"
    );
    const count = await embedAndStoreChunks(chunks);

    return NextResponse.json({
      success: true,
      chunksStored: count,
      message: `Seeded Neo4j schema and stored ${count} playbook chunks with embeddings`,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
