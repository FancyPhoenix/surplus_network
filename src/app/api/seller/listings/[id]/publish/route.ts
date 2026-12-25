import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { isHiddenByReports } from "@/lib/reports";
import { requireShopManager } from "@/lib/seller/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

  const db = getDb();
  const current = await db
    .select({ id: listings.id, shopId: listings.shopId, status: listings.status, quantityLeft: listings.quantityLeft })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (current.length === 0) return jsonError("Listing not found", 404);

  const listing = current[0];

  // Enforce shop ownership.
  const auth = await requireShopManager(listing.shopId);
  if (auth instanceof Response) return auth;

  const quantityLeft = Number(listing.quantityLeft);

  if (quantityLeft <= 0) {
    return jsonError("Cannot publish a listing with no quantity left.", 400);
  }

  if (listing.status === "available") {
    return jsonError("Listing is already published.", 400);
  }

  if (await isHiddenByReports(id)) {
    return jsonError("This listing was hidden after buyer reports. Only our team can restore it.", 403);
  }

  const updated = await db
    .update(listings)
    .set({ status: "available" })
    .where(eq(listings.id, id))
    .returning({ id: listings.id, status: listings.status });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true, status: updated[0].status });
}
