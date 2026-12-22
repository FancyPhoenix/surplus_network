import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";
import { parseListingPayload } from "@/lib/api/listing-input";
import { isCurrentShopListing } from "@/lib/seller/context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!(await isCurrentShopListing(id))) return jsonError("Listing not found", 404);

  const db = getDb();
  const listing = await db
    .select()
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (listing.length === 0) return jsonError("Listing not found", 404);

  return Response.json(listing[0], { headers: NO_STORE });
}

export async function PATCH(req: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!(await isCurrentShopListing(id))) return jsonError("Listing not found", 404);

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const parsed = parseListingPayload(body);
  if (!parsed.ok) return jsonError(parsed.error);

  const { value } = parsed;
  const db = getDb();
  const updated = await db
    .update(listings)
    .set({
      name: value.name,
      kind: value.kind,
      price: value.price === null ? null : String(value.price),
      originalPrice:
        value.originalPrice === null ? null : String(value.originalPrice),
      quantityAvailable: value.quantity,
      quantityLeft: value.quantity,
      pickupUntil: value.pickupUntil,
      allergens: value.allergens,
      description: value.description,
      safeToEat: value.safeToEat,
    })
    .where(eq(listings.id, id))
    .returning({ id: listings.id });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!(await isCurrentShopListing(id))) return jsonError("Listing not found", 404);

  const db = getDb();
  const deleted = await db
    .delete(listings)
    .where(eq(listings.id, id))
    .returning({ id: listings.id });

  if (deleted.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true });
}
