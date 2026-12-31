import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";
import { markListingSoldOutWithToken } from "@/lib/pickup";
import { requireShopStaff } from "@/lib/seller/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Matches the buyer's 6-digit pickup code and deducts the collected quantity. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const [current] = await getDb()
    .select({ shopId: listings.shopId })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);
  if (!current) return jsonError("Listing not found", 404);

  // Enforce shop ownership.
  const auth = await requireShopStaff(current.shopId);
  if (auth instanceof Response) return auth;

  const result = await markListingSoldOutWithToken({
    listingId: id,
    shopId: current.shopId,
    buyerToken: body.buyerToken,
    quantity: body.quantity,
  });
  if (!result.ok) return jsonError(result.message, 400);

  return Response.json({
    ok: true,
    verified: result.data.verified,
    quantitySold: result.data.quantitySold,
    quantityLeft: result.data.quantityLeft,
  });
}
