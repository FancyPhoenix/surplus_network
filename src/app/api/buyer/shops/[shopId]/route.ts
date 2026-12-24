import { getDb } from "@/db";
import { shops, listings } from "@/db/schema";
import { eq, and, gt, sql } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { attachListingPhotos, shopPhotoUrl } from "@/lib/photos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ shopId: string }> },
) {
  const { shopId } = await params;
  if (!isUuid(shopId)) return jsonError("Invalid shop id.");

  const db = getDb();
  const shop = await db
    .select({
      id: shops.id,
      name: shops.name,
      category: shops.category,
      isApproved: shops.isApproved,
      address: shops.address,
      photoUrl: shops.photoUrl,
    })
    .from(shops)
    .where(and(eq(shops.id, shopId), eq(shops.isApproved, true)))
    .limit(1);

  if (shop.length === 0) {
    return jsonError("Shop not found", 404);
  }

  const shopListings = await db
    .select()
    .from(listings)
    .where(
      and(
        eq(listings.shopId, shopId),
        eq(listings.status, "available"),
        gt(listings.quantityLeft, 0),
        gt(listings.pickupUntil, sql`now()`),
      ),
    );

  return Response.json(
    {
      id: shop[0].id,
      name: shop[0].name,
      category: shop[0].category,
      approved: shop[0].isApproved,
      address: shop[0].address,
      // Short-lived signed URLs (or null) for the shop and each listing's cover photo.
      photoUrl: await shopPhotoUrl(shop[0]),
      listings: await attachListingPhotos(shopListings),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}