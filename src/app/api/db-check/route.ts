import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const expectedTables = [
  "profiles",
  "shops",
  "shop_members",
  "listings",
  "listing_images",
  "orders",
  "order_items",
  "reviews",
  "reports",
] as const;

export async function GET() {
  // Diagnostic: lists tables and shops (including unapproved ones). Admins only.
  const admin = await requireAdmin();
  if (admin instanceof Response) return admin;

  const headers = {
    "Cache-Control": "no-store",
  };

  try {
    const db = getDb();

    const tables = await db.execute(sql`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_name IN (${sql.join(
          expectedTables.map((name) => sql`${name}`),
          sql`, `,
        )})
      ORDER BY table_name
    `);

    const sampleShops = await db
      .select({
        id: shops.id,
        name: shops.name,
        currency: shops.currency,
        isActive: shops.isActive,
        createdAt: shops.createdAt,
      })
      .from(shops)
      .limit(5);

    return Response.json(
      {
        database: "connected",
        expectedTables,
        presentTables: tables.map((row) => String(row.table_name)),
        sampleShops,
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
