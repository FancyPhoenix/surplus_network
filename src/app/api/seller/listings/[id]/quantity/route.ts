import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  integerBetween,
  isUuid,
  jsonError,
  readJsonObject,
} from "@/lib/api/validation";
import { isCurrentShopListing } from "@/lib/seller/context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!(await isCurrentShopListing(id))) return jsonError("Listing not found", 404);

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const quantity = integerBetween(body.quantity, 0, 99);
  if (quantity === null) {
    return jsonError("Quantity must be a whole number between 0 and 99.");
  }

  const db = getDb();
  const updated = await db
    .update(listings)
    .set({ quantityLeft: quantity, quantityAvailable: quantity })
    .where(eq(listings.id, id))
    .returning({ id: listings.id });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true, quantity });
}
