import { v4 as uuid } from "uuid";
import { embedMany } from "ai";
import { embeddingModel } from "@/lib/ai/openai";
import { write } from "./driver";

interface PlaybookChunk {
  id: string;
  section: string;
  text: string;
  embedding?: number[];
}

export function chunkPlaybook(markdown: string): Omit<PlaybookChunk, "embedding">[] {
  const chunks: Omit<PlaybookChunk, "embedding">[] = [];
  const sections = markdown.split(/^## /m).filter(Boolean);

  for (const section of sections) {
    const lines = section.trim().split("\n");
    const sectionTitle = lines[0].trim().replace(/^#+ /, "");
    const body = lines.slice(1).join("\n").trim();

    if (!body) continue;

    // Split into paragraphs
    const paragraphs = body.split(/\n\n+/).filter((p) => p.trim().length > 50);

    for (const para of paragraphs) {
      chunks.push({
        id: uuid(),
        section: sectionTitle,
        text: para.trim(),
      });
    }
  }

  return chunks;
}

export async function storeChunksWithoutEmbeddings(chunks: Omit<PlaybookChunk, "embedding">[]) {
  for (const chunk of chunks) {
    await write(
      `MERGE (c:PlaybookChunk {id: $id})
       SET c.section = $section,
           c.text = $text`,
      {
        id: chunk.id,
        section: chunk.section,
        text: chunk.text,
      }
    );
  }
  return chunks.length;
}

export async function embedAndStoreChunks(chunks: Omit<PlaybookChunk, "embedding">[]) {
  const texts = chunks.map((c) => c.text);
  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: texts,
  });

  // Store chunks in Neo4j with embeddings
  for (let i = 0; i < chunks.length; i++) {
    await write(
      `MERGE (c:PlaybookChunk {id: $id})
       SET c.section = $section,
           c.text = $text,
           c.embedding = $embedding`,
      {
        id: chunks[i].id,
        section: chunks[i].section,
        text: chunks[i].text,
        embedding: embeddings[i],
      }
    );
  }

  return chunks.length;
}
