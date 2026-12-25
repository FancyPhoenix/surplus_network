import { getDb } from "@/db";
import { reports, listings, shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const db = getDb();
  const rows = await db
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
    .orderBy(reports.createdAt);

  return Response.json({ reports: rows }, { headers: NO_STORE });
}