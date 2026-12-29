import { getDb } from "@/db";
import { listings, shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";
import { parseListingPayload } from "@/lib/api/listing-input";
import { requireShopManager } from "@/lib/seller/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  if (!isUuid(body.shopId)) return jsonError("Invalid shop id.");

  const parsed = parseListingPayload(body);
  if (!parsed.ok) return jsonError(parsed.error);

  const { value } = parsed;

  // Owners and managers may post food.
  const auth = await requireShopManager(body.shopId);
  if (auth instanceof Response) return auth;

  // Approved shops only may create listings.
  const db = getDb();
  const shop = await db
    .select({ isApproved: shops.isApproved })
    .from(shops)
    .where(eq(shops.id, body.shopId))
    .limit(1);
  if (shop.length === 0 || !shop[0].isApproved) {
    return jsonError("Shop must be approved before posting food.", 403);
  }

  const [listing] = await db
    .insert(listings)
    .values({
      shopId: body.shopId,
      name: value.name,
      expirationDate: value.expirationDate,
      kind: value.kind,
      price: value.price === null ? null : String(value.price),
      originalPrice:
        value.originalPrice === null ? null : String(value.originalPrice),
      quantityAvailable: value.quantity,
      quantityLeft: value.quantity,
      status: "available",
      pickupUntil: value.pickupUntil,
      allergens: value.allergens,
      description: value.description,
      safeToEat: value.safeToEat,
    })
    .returning({ id: listings.id });

  if (!listing) return jsonError("Failed to create listing.", 500);

  return Response.json({ listingId: listing.id }, { status: 201 });
}
