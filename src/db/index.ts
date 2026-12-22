import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { dbSetupTest, drizzleMigrations } from "./legacy-schema";
import * as schema from "./schema";

// Include read-only infrastructure tables in the runtime client for inspection.
// Only `./schema` is passed to Drizzle Kit for migration generation.
const runtimeSchema = { ...schema, dbSetupTest, drizzleMigrations };

let db: ReturnType<typeof createDb> | undefined;
let client: ReturnType<typeof postgres> | undefined;

function createDb(connection: ReturnType<typeof postgres>) {
  return drizzle(connection, { schema: runtimeSchema });
}

export function getDb() {
  if (!db) {
    const url = process.env.DATABASE_URL;

    if (!url) {
      throw new Error("DATABASE_URL is missing");
    }

    // Neon's pooled endpoint uses PgBouncer in transaction mode: disable prepared
    // statements and cap the per-process pool.
    client = postgres(url, {
      prepare: false,
      max: 1,
    });
    db = createDb(client);
  }

  return db;
}

export * from "./neon-auth-schema";
export * from "./legacy-schema";

/** Close the pooled client (used by CLI scripts; not needed in Next.js requests). */
export async function closeDb() {
  if (client) {
    await client.end();
    client = undefined;
    db = undefined;
  }
}
