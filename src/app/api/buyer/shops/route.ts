import { getDb } from "@/db";
import { shops, listings } from "@/db/schema";
import { and, asc, eq, ilike, inArray, sql, type SQL, gt } from "drizzle-orm";
import { integerBetween, jsonError, optionalText } from "@/lib/api/validation";
import { shopPhotoUrl } from "@/lib/photos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const MAX_LIMIT = 100;

/** Approved shops by name: ?q=, ?category=, ?limit= (1-100, default 100) and ?offset=. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = optionalText(searchParams.get("q") ?? undefined, 100);
  const category = optionalText(searchParams.get("category") ?? undefined, 50);

  if (query === null || category === null) {
    return jsonError("Invalid search parameters.");
  }

  const limit = integerBetween(searchParams.get("limit") ?? MAX_LIMIT, 1, MAX_LIMIT);
  if (limit === null) return jsonError(`Limit must be between 1 and ${MAX_LIMIT}.`);
  const offset = integerBetween(searchParams.get("offset") ?? 0, 0, 10000);
  if (offset === null) return jsonError("Offset must be a whole number between 0 and 10000.");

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
    .where(and(...conditions))
    .orderBy(asc(shops.name), asc(shops.id))
    .limit(limit)
    .offset(offset);
  if (allShops.length === 0) return Response.json([], { headers: NO_STORE });

  const listingsPerShop = await db
    .select({
      shopId: listings.shopId,
      count: sql<number>`count(*)`.mapWith((value) => Number(value)),
    })
    .from(listings)
    .where(
      and(
        inArray(listings.shopId, allShops.map((shop) => shop.id)),
        eq(listings.status, "available"),
        gt(listings.quantityLeft, 0),
        gt(listings.pickupUntil, sql`now()`),
      ),
    )
    .groupBy(listings.shopId);

  const countsMap = new Map<string, number>();
  for (const row of listingsPerShop) {
    countsMap.set(row.shopId, row.count);
  }

  return Response.json(
    allShops.map((shop) => ({
      id: shop.id,
      name: shop.name,
      category: shop.category,
      isApproved: shop.isApproved,
      address: shop.address,
      // The photo's address, or null when the shop has no photo.
      photoUrl: shopPhotoUrl(shop),
      availableCount: countsMap.get(shop.id) ?? 0,
    })),
    { headers: NO_STORE },
  );
}
