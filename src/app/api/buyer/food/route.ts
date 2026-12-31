import { getDb } from "@/db";
import { listings as listingsTable, shops } from "@/db/schema";
import { and, count, desc, eq, gt, ilike, sql, type SQL } from "drizzle-orm";
import { jsonError, optionalText } from "@/lib/api/validation";
import { attachListingPhotos } from "@/lib/photos";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

type ListingRow = typeof listingsTable.$inferSelect;

function toListingResponse(listing: ListingRow) {
  return {
    id: listing.id,
    shopId: listing.shopId,
    name: listing.name,
    expirationDate: listing.expirationDate,
    kind: listing.kind,
    price: listing.price === null ? null : Number(listing.price),
    originalPrice: listing.originalPrice === null ? null : Number(listing.originalPrice),
    quantityAvailable: listing.quantityAvailable,
    quantityLeft: Number(listing.quantityLeft),
    status: listing.status,
    pickupUntil: listing.pickupUntil,
    allergens: listing.allergens ?? [],
    description: listing.description,
    safeToEat: listing.safeToEat,
    createdAt: listing.createdAt,
    updatedAt: listing.updatedAt,
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const query = optionalText(searchParams.get("q") ?? undefined, 100);
  const category = optionalText(searchParams.get("category") ?? undefined, 50);
  const tab = searchParams.get("tab") ?? "discount";
  const sort = searchParams.get("sort") ?? "newest";
  const limitRaw = searchParams.get("limit");
  const offsetRaw = searchParams.get("offset");

  if (query === null || category === null) {
    return jsonError("Invalid search parameters.");
  }

  if (tab !== "discount" && tab !== "free") {
    return jsonError("Tab must be 'discount' or 'free'.");
  }

  const limit = limitRaw ? integerBetween(limitRaw, 1, MAX_LIMIT) : DEFAULT_LIMIT;
  if (limit === null) {
    return jsonError(`Limit must be between 1 and ${MAX_LIMIT}.`);
  }

  const offset = offsetRaw ? integerBetween(offsetRaw, 0, 10000) : 0;
  if (offset === null) {
    return jsonError("Offset must be a whole number between 0 and 10000.");
  }

  const db = getDb();

  const conditions = [
    eq(listingsTable.status, "available"),
    gt(listingsTable.quantityLeft, 0),
    gt(listingsTable.pickupUntil, sql`now()`),
    eq(shops.isApproved, true),
  ];

  if (tab === "free") {
    conditions.push(eq(listingsTable.kind, "free"));
  } else {
    conditions.push(eq(listingsTable.kind, "discount"));
    conditions.push(
      (sql`${listingsTable.price} IS NOT NULL AND ${listingsTable.price} > 0` as unknown) as SQL,
    );
  }

  if (category && category !== "all") {
    conditions.push(eq(shops.category, category));
  }

  if (query) {
    conditions.push(
      (sql`(${ilike(listingsTable.name, `%${query}%`)} or ${ilike(shops.name, `%${query}%`)})` as unknown) as SQL,
    );
  }

  let orderBy: SQL<unknown>;
  switch (sort) {
    case "price-low":
      orderBy = (sql`${listingsTable.price} ASC NULLS LAST` as unknown) as SQL<unknown>;
      break;
    case "price-high":
      orderBy = (sql`${listingsTable.price} DESC NULLS LAST` as unknown) as SQL<unknown>;
      break;
    case "nearest":
    default:
      // Newest first. This endpoint has no buyer location, so "nearest" gets the same.
      orderBy = desc(listingsTable.createdAt);
      break;
  }

  const [listings, totalResult] = await Promise.all([
    db
      .select({ listing: listingsTable, shop: shops })
      .from(listingsTable)
      .innerJoin(shops, eq(listingsTable.shopId, shops.id))
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: count() })
      .from(listingsTable)
      .innerJoin(shops, eq(listingsTable.shopId, shops.id))
      .where(and(...conditions)),
  ]);

  return Response.json(
    {
      // photoUrl: the address of the cover photo, or null.
      listings: await attachListingPhotos(listings.map(({ listing }) => toListingResponse(listing))),
      pagination: {
        limit,
        offset,
        total: Number(totalResult[0]?.count ?? 0),
        hasMore: offset + listings.length < Number(totalResult[0]?.count ?? 0),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function integerBetween(value: string, min: number, max: number): number | null {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}
