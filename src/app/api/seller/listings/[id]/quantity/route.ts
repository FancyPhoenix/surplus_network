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
    .select({ id: listings.id, shopId: listings.shopId })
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

  const updated = await db
    .update(listings)
    .set({ quantityLeft: quantity, quantityAvailable: quantity })
    .where(eq(listings.id, id))
    .returning({ id: listings.id });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true, quantity });
}
