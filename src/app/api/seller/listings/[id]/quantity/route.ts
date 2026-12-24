import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  integerBetween,
  isUuid,
  jsonError,
  readJsonObject,
} from "@/lib/api/validation";
import { requireShopStaff } from "@/lib/seller/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

  const db = getDb();
  const current = await db
    .select({
      id: listings.id,
      shopId: listings.shopId,
      status: listings.status,
      quantityAvailable: listings.quantityAvailable,
    })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (current.length === 0) return jsonError("Listing not found", 404);

  // Enforce shop ownership.
  const auth = await requireShopStaff(current[0].shopId);
  if (auth instanceof Response) return auth;

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const quantity = integerBetween(body.quantity, 0, 99);
  if (quantity === null) {
    return jsonError("Quantity must be a whole number between 0 and 99.");
  }

  // quantity_left is the stock still on offer; quantity_available is the total
  // originally posted, so it only grows if the seller adds more than that.
  // Running out marks the listing sold out; restocking a sold-out listing
  // puts it back on sale.
  const { status, quantityAvailable } = current[0];
  const soldOut = quantity === 0;
  const updated = await db
    .update(listings)
    .set({
      quantityLeft: quantity,
      quantityAvailable: Math.max(quantityAvailable, quantity),
      ...(soldOut && status === "available"
        ? { status: "sold_out" as const, soldOutAt: new Date() }
        : {}),
      ...(!soldOut && status === "sold_out"
        ? { status: "available" as const, soldOutAt: null }
        : {}),
    })
    .where(eq(listings.id, id))
    .returning({ id: listings.id });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true, quantity });
}
