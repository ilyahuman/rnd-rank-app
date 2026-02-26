import neo4j, { Driver } from "neo4j-driver";

const globalForNeo4j = globalThis as unknown as { neo4jDriver: Driver };

export const driver =
  globalForNeo4j.neo4jDriver ??
  neo4j.driver(
    process.env.NEO4J_URI ?? "bolt://localhost:7687",
    neo4j.auth.basic(
      process.env.NEO4J_USERNAME ?? "neo4j",
      process.env.NEO4J_PASSWORD ?? "devpassword123"
    ),
    { disableLosslessIntegers: true }
  );

if (process.env.NODE_ENV !== "production") {
  globalForNeo4j.neo4jDriver = driver;
}

export async function read<T>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session = driver.session();
  try {
    const result = await session.executeRead((tx) => tx.run(cypher, params));
    return result.records.map((r) => r.toObject() as T);
  } finally {
    await session.close();
  }
}

export async function write<T>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session = driver.session();
  try {
    const result = await session.executeWrite((tx) => tx.run(cypher, params));
    return result.records.map((r) => r.toObject() as T);
  } finally {
    await session.close();
  }
}
