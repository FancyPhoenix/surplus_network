import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  isForeignKeyViolation,
  isUuid,
  jsonError,
  readJsonObject,
} from "@/lib/api/validation";
import { parseListingPayload } from "@/lib/api/listing-input";
import { listingPhotoKeys } from "@/lib/photos";
import { deletePhotos } from "@/lib/storage";
import { requireShopManager, requireShopStaff } from "@/lib/seller/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

  const db = getDb();
  const listing = await db
    .select({ shopId: listings.shopId })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (listing.length === 0) return jsonError("Listing not found", 404);

  // Any team member (staff or higher) may read the listing.
  const auth = await requireShopStaff(listing[0].shopId);
  if (auth instanceof Response) return auth;

  const fullListing = await db
    .select()
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  return Response.json(fullListing[0], { headers: NO_STORE });
}

export async function PATCH(req: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

  const db = getDb();
  const listing = await db
    .select({ shopId: listings.shopId })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (listing.length === 0) return jsonError("Listing not found", 404);

  // Owners and managers may manage listings.
  const auth = await requireShopManager(listing[0].shopId);
  if (auth instanceof Response) return auth;

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const parsed = parseListingPayload(body);
  if (!parsed.ok) return jsonError(parsed.error);

  const { value } = parsed;
  const updated = await db
    .update(listings)
    .set({
      name: value.name,
      expirationDate: value.expirationDate,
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

  const db = getDb();
  const listing = await db
    .select({ shopId: listings.shopId })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (listing.length === 0) return jsonError("Listing not found", 404);

  // Owners and managers may manage listings.
  const auth = await requireShopManager(listing[0].shopId);
  if (auth instanceof Response) return auth;

  const photoKeys = await listingPhotoKeys([id]);
  let deleted: { id: string }[];
  try {
    deleted = await db
      .delete(listings)
      .where(eq(listings.id, id))
      .returning({ id: listings.id });
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      return jsonError(
        "This listing has orders and cannot be deleted. Unpublish it instead.",
        409,
      );
    }
    throw error;
  }

  if (deleted.length === 0) return jsonError("Listing not found", 404);

  await deletePhotos(photoKeys);
  return Response.json({ ok: true });
}
