import { write } from "./driver";

const constraints = [
  "CREATE CONSTRAINT idea_id IF NOT EXISTS FOR (i:Idea) REQUIRE i.id IS UNIQUE",
  "CREATE CONSTRAINT chunk_id IF NOT EXISTS FOR (c:PlaybookChunk) REQUIRE c.id IS UNIQUE",
  "CREATE CONSTRAINT tech_id IF NOT EXISTS FOR (t:Technology) REQUIRE t.id IS UNIQUE",
  "CREATE CONSTRAINT dataset_id IF NOT EXISTS FOR (d:Dataset) REQUIRE d.id IS UNIQUE",
  "CREATE CONSTRAINT person_id IF NOT EXISTS FOR (p:Person) REQUIRE p.id IS UNIQUE",
  "CREATE CONSTRAINT risk_id IF NOT EXISTS FOR (r:Risk) REQUIRE r.id IS UNIQUE",
  "CREATE CONSTRAINT metric_id IF NOT EXISTS FOR (m:Metric) REQUIRE m.id IS UNIQUE",
  "CREATE CONSTRAINT domain_id IF NOT EXISTS FOR (d:Domain) REQUIRE d.id IS UNIQUE",
];

const vectorIndexes = [
  `CREATE VECTOR INDEX playbookChunks IF NOT EXISTS
   FOR (c:PlaybookChunk) ON c.embedding
   OPTIONS { indexConfig: { \`vector.dimensions\`: 1536, \`vector.similarity_function\`: 'cosine' } }`,
  `CREATE VECTOR INDEX entityEmbeddings IF NOT EXISTS
   FOR (e:Entity) ON e.embedding
   OPTIONS { indexConfig: { \`vector.dimensions\`: 1536, \`vector.similarity_function\`: 'cosine' } }`,
];

export async function seedNeo4j() {
  for (const cypher of constraints) {
    try {
      await write(cypher);
    } catch (e) {
      // Constraint may already exist
      console.log(`Constraint may already exist: ${(e as Error).message}`);
    }
  }

  for (const cypher of vectorIndexes) {
    try {
      await write(cypher);
    } catch (e) {
      console.log(`Vector index may already exist: ${(e as Error).message}`);
    }
  }

  console.log("Neo4j schema seeded successfully");
}
