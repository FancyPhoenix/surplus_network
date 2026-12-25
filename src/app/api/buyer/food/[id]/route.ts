import { getDb } from "@/db";
import { listings, shops } from "@/db/schema";
import { and, eq, gt, sql } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid food id.");

  const db = getDb();
  const listing = await db
    .select({ listing: listings })
    .from(listings)
    .innerJoin(shops, eq(listings.shopId, shops.id))
    .where(
      and(
        eq(listings.id, id),
        eq(listings.status, "available"),
        gt(listings.quantityLeft, 0),
        gt(listings.pickupUntil, sql`now()`),
        eq(shops.isApproved, true),
      ),
    )
    .limit(1);

  if (listing.length === 0) {
    return jsonError("Food not found", 404);
  }

  return Response.json(listing[0].listing, {
    headers: { "Cache-Control": "no-store" },
  });
}