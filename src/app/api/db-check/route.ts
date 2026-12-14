import { getDb } from "@/db";
import { dbSetupTest } from "@/db/schema";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const headers = {
    "Cache-Control": "no-store",
  };

  try {
    const db = getDb();

    const rows = await db.select().from(dbSetupTest);

    const columns = await db.execute(sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'db_setup_test'
      ORDER BY ordinal_position
    `);

    return Response.json(
      {
        environment: process.env.VERCEL_ENV ?? "local",
        branch: process.env.VERCEL_GIT_COMMIT_REF ?? "local",
        database: "connected",
        columns: columns.map((row) => row.column_name),
        data: rows,
      },
      { headers },
    );
  } catch (error) {
    console.error("Database check failed", error);

    return Response.json(
      { database: "connection or query failed" },
      { status: 503, headers },
    );
  }
}
