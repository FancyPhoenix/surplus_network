import { getDb } from "@/db";
import { shops, listings } from "@/db/schema";
import { and, eq, ilike, sql, type SQL, gt } from "drizzle-orm";
import { jsonError, optionalText } from "@/lib/api/validation";
import { shopPhotoUrl } from "@/lib/photos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = optionalText(searchParams.get("q") ?? undefined, 100);
  const category = optionalText(searchParams.get("category") ?? undefined, 50);

  if (query === null || category === null) {
    return jsonError("Invalid search parameters.");
  }

  const db = getDb();
  const conditions: SQL[] = [eq(shops.isActive, true), eq(shops.isApproved, true)];

  if (category && category !== "all") {
    conditions.push(eq(shops.category, category));
  }
  if (query) {
    conditions.push(ilike(shops.name, `%${query}%`));
  }

  const allShops = await db
    .select({
      id: shops.id,
      name: shops.name,
      category: shops.category,
      isApproved: shops.isApproved,
      address: shops.address,
      photoUrl: shops.photoUrl,
    })
    .from(shops)
    .where(and(...conditions));

  const listingsPerShop = await db
    .select({
      shopId: listings.shopId,
      count: sql<number>`count(*)`.mapWith((value) => Number(value)),
    })
    .from(listings)
    .where(and(eq(listings.status, "available"), sql`${listings.quantityLeft} > 0`, gt(listings.pickupUntil, sql`now()`)))
    .groupBy(listings.shopId);

  const countsMap = new Map<string, number>();
  for (const row of listingsPerShop) {
    countsMap.set(row.shopId, row.count);
  }

  return Response.json(
    await Promise.all(allShops.map(async (shop) => ({
      id: shop.id,
      name: shop.name,
      category: shop.category,
      isApproved: shop.isApproved,
      address: shop.address,
      // A short-lived signed URL, or null when the shop has no photo.
      photoUrl: await shopPhotoUrl(shop),
      availableCount: countsMap.get(shop.id) ?? 0,
    }))),
    { headers: NO_STORE },
  );
}
