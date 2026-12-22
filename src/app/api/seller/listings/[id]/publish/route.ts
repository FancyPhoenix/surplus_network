import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { isCurrentShopListing } from "@/lib/seller/context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!(await isCurrentShopListing(id))) return jsonError("Listing not found", 404);

  const db = getDb();

  // Fetch current listing to enforce status rules.
  const current = await db
    .select({ status: listings.status, quantityLeft: listings.quantityLeft })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (current.length === 0) return jsonError("Listing not found", 404);

  const listing = current[0];
  const quantityLeft = Number(listing.quantityLeft);

  // Cannot publish a listing with no stock.
  if (quantityLeft <= 0) {
    return jsonError("Cannot publish a listing with no quantity left.", 400);
  }

  // Only transition to "available" from a non-published state.
  if (listing.status === "available") {
    return jsonError("Listing is already published.", 400);
  }

  const updated = await db
    .update(listings)
    .set({ status: "available" })
    .where(eq(listings.id, id))
    .returning({ id: listings.id, status: listings.status });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true, status: updated[0].status });
}
