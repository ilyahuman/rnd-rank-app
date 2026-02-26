import { embed } from "ai";
import { embeddingModel } from "@/lib/ai/openai";
import { read } from "./driver";

interface PlaybookTip {
  text: string;
  section: string;
  score: number;
}

export async function queryPlaybook(query: string, topK = 5): Promise<PlaybookTip[]> {
  const { embedding } = await embed({
    model: embeddingModel,
    value: query,
  });

  const tips = await read<PlaybookTip>(
    `CALL db.index.vector.queryNodes('playbookChunks', $topK, $queryEmbedding)
     YIELD node AS chunk, score
     WHERE score > 0.7
     RETURN chunk.text AS text, chunk.section AS section, score
     ORDER BY score DESC`,
    { topK, queryEmbedding: embedding }
  );

  return tips;
}
