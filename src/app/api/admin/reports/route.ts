import { getDb } from "@/db";
import { reports, listings, shops } from "@/db/schema";
import { desc, eq, isNotNull, isNull, type SQL } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

const MAX_OPEN = 500;
const MAX_RESOLVED = 200;

/** Open reports, and the most recently resolved ones. */
export async function GET() {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const db = getDb();
  const read = (where: SQL, newest: SQL, limit: number) => db
    .select({
      id: reports.id,
      listingId: reports.listingId,
      reporterId: reports.reporterId,
      reason: reports.reason,
      details: reports.details,
      createdAt: reports.createdAt,
      resolvedAt: reports.resolvedAt,
      resolvedAction: reports.resolvedAction,
      listingName: listings.name,
      listingStatus: listings.status,
      shopId: shops.id,
      shopName: shops.name,
    })
    .from(reports)
    .leftJoin(listings, eq(reports.listingId, listings.id))
    .leftJoin(shops, eq(listings.shopId, shops.id))
    .where(where)
    .orderBy(newest)
    .limit(limit);

  const [open, resolved] = await Promise.all([
    read(isNull(reports.resolvedAt), desc(reports.createdAt), MAX_OPEN),
    read(isNotNull(reports.resolvedAt), desc(reports.resolvedAt), MAX_RESOLVED),
  ]);
  const rows = [...open, ...resolved].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  return Response.json({ reports: rows }, { headers: NO_STORE });
}