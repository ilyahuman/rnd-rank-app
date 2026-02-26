import { read, write } from "./driver";
import type { GraphNode, GraphEdge, NodeType, RelationshipType } from "@/lib/schemas/memory";

function normalizeLabel(label: string): string {
  return label.toLowerCase().trim().replace(/\s+/g, "_");
}

export async function upsertNode(node: {
  label: string;
  type: NodeType;
  properties?: Record<string, unknown>;
}): Promise<string> {
  const id = normalizeLabel(node.label);
  const nodeLabel = node.type;

  await write(
    `MERGE (n:${nodeLabel} {id: $id})
     SET n.label = $label, n.type = $type, n += $props`,
    {
      id,
      label: node.label,
      type: node.type,
      props: node.properties ?? {},
    }
  );

  return id;
}

export async function upsertEdge(edge: {
  sourceId: string;
  targetId: string;
  relationship: RelationshipType;
  weight?: number;
}): Promise<void> {
  await write(
    `MATCH (a {id: $sourceId}), (b {id: $targetId})
     MERGE (a)-[r:${edge.relationship}]->(b)
     SET r.weight = $weight`,
    {
      sourceId: edge.sourceId,
      targetId: edge.targetId,
      weight: edge.weight ?? 1.0,
    }
  );
}

export async function getAllNodes(): Promise<GraphNode[]> {
  const results = await read<{
    id: string;
    label: string;
    type: string;
    props: Record<string, unknown>;
  }>(
    `MATCH (n)
     WHERE n.type IS NOT NULL
     RETURN n.id AS id, n.label AS label, n.type AS type, properties(n) AS props
     ORDER BY n.type, n.label`
  );

  return results.map((r) => ({
    id: r.id,
    label: r.label,
    type: r.type as NodeType,
    properties: r.props,
  }));
}

export async function getAllEdges(): Promise<GraphEdge[]> {
  const results = await read<{
    source: string;
    target: string;
    relationship: string;
    weight: number;
  }>(
    `MATCH (a)-[r]->(b)
     WHERE a.type IS NOT NULL AND b.type IS NOT NULL
     RETURN a.id AS source, b.id AS target, type(r) AS relationship, coalesce(r.weight, 1.0) AS weight`
  );

  return results.map((r) => ({
    source: r.source,
    target: r.target,
    relationship: r.relationship as RelationshipType,
    weight: r.weight,
  }));
}

export async function deleteNode(id: string): Promise<void> {
  await write(`MATCH (n {id: $id}) DETACH DELETE n`, { id });
}

export async function batchUpsertGraphData(
  nodes: GraphNode[],
  edges: GraphEdge[]
): Promise<{ nodesWritten: number; edgesWritten: number }> {
  // Batch upsert nodes with type-specific labels
  if (nodes.length > 0) {
    const nodeData = nodes.map((n) => ({
      id: n.id,
      label: n.label,
      type: n.type,
      props: n.properties ?? {},
    }));

    await write(
      `UNWIND $nodes AS n
       MERGE (node {id: n.id})
       SET node.label = n.label, node.type = n.type, node += n.props`,
      { nodes: nodeData }
    );

    // Add type-specific labels for Neo4j constraint compatibility
    const nodesByType = new Map<string, string[]>();
    for (const n of nodes) {
      const ids = nodesByType.get(n.type) ?? [];
      ids.push(n.id);
      nodesByType.set(n.type, ids);
    }
    for (const [type, ids] of nodesByType) {
      await write(
        `UNWIND $ids AS id
         MATCH (n {id: id})
         CALL apoc.create.addLabels(n, [$label]) YIELD node
         RETURN count(node)`,
        { ids, label: type }
      ).catch(() => {
        // APOC not available — fall back to per-type SET
        // Cypher requires static labels, so we run one query per type
        return write(
          `MATCH (n) WHERE n.id IN $ids SET n:\`${type}\``,
          { ids }
        );
      });
    }
  }

  // Batch upsert edges grouped by relationship type
  if (edges.length > 0) {
    const edgesByRel = new Map<string, { source: string; target: string; weight: number }[]>();
    for (const e of edges) {
      const group = edgesByRel.get(e.relationship) ?? [];
      group.push({ source: e.source, target: e.target, weight: e.weight ?? 1.0 });
      edgesByRel.set(e.relationship, group);
    }

    for (const [relType, rels] of edgesByRel) {
      await write(
        `UNWIND $rels AS r
         MATCH (a {id: r.source}), (b {id: r.target})
         MERGE (a)-[rel:\`${relType}\`]->(b)
         SET rel.weight = r.weight`,
        { rels }
      );
    }
  }

  return { nodesWritten: nodes.length, edgesWritten: edges.length };
}

export async function getGraphStats(): Promise<{
  nodeCount: number;
  edgeCount: number;
  nodesByType: Record<string, number>;
}> {
  const nodeCountResult = await read<{ count: number }>(
    `MATCH (n) WHERE n.type IS NOT NULL RETURN count(n) AS count`
  );
  const edgeCountResult = await read<{ count: number }>(
    `MATCH ()-[r]->() RETURN count(r) AS count`
  );
  const nodesByTypeResult = await read<{ type: string; count: number }>(
    `MATCH (n) WHERE n.type IS NOT NULL RETURN n.type AS type, count(n) AS count ORDER BY count DESC`
  );

  return {
    nodeCount: nodeCountResult[0]?.count ?? 0,
    edgeCount: edgeCountResult[0]?.count ?? 0,
    nodesByType: Object.fromEntries(
      nodesByTypeResult.map((r) => [r.type, r.count])
    ),
  };
}
