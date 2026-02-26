import { read } from "./driver";

interface ContextItem {
  sourceLabel: string;
  rel1: string;
  neighborLabel: string;
  rel2?: string;
  neighbor2Label?: string;
}

export async function getGraphContextForIdea(ideaId: string): Promise<string> {
  const results = await read<{
    iLabel: string;
    rel1: string;
    n1Label: string;
    rel2: string | null;
    n2Label: string | null;
  }>(
    `MATCH (i:Idea {id: $ideaId})-[r1]-(n1)
     OPTIONAL MATCH (n1)-[r2]-(n2)
     WHERE n2 <> i
     RETURN i.label AS iLabel, type(r1) AS rel1, n1.label AS n1Label,
            type(r2) AS rel2, n2.label AS n2Label
     LIMIT 50`,
    { ideaId }
  );

  if (results.length === 0) return "";

  const lines: string[] = [`Knowledge graph context for "${results[0].iLabel}":`];
  const seen = new Set<string>();

  for (const r of results) {
    const key1 = `${r.iLabel}-${r.rel1}-${r.n1Label}`;
    if (!seen.has(key1)) {
      lines.push(`- ${r.iLabel} --[${formatRel(r.rel1)}]--> ${r.n1Label}`);
      seen.add(key1);
    }
    if (r.rel2 && r.n2Label) {
      const key2 = `${r.n1Label}-${r.rel2}-${r.n2Label}`;
      if (!seen.has(key2)) {
        lines.push(`  - ${r.n1Label} --[${formatRel(r.rel2)}]--> ${r.n2Label}`);
        seen.add(key2);
      }
    }
  }

  return lines.join("\n");
}

export async function getGraphContextForIdeas(ideaIds: string[]): Promise<string> {
  const contexts: string[] = [];
  for (const id of ideaIds) {
    const ctx = await getGraphContextForIdea(id);
    if (ctx) contexts.push(ctx);
  }
  return contexts.join("\n\n");
}

function formatRel(rel: string): string {
  return rel.replace(/_/g, " ").toLowerCase();
}
