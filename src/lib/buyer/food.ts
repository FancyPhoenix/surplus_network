/**
 * Buyer food data boundary.
 *
 * Pages call the async loaders below; the pure helpers in this module keep the
 * shape that the finished buyer components expect (`FoodListing`).
 */

import { cache } from "react";
import { and, desc, eq, gt, ilike, ne, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { listings as listingsTable, shops } from "@/db/schema";
import { isUuid } from "@/lib/api/validation";
import { isOnOffer } from "@/lib/listing";
import { attachListingPhotos } from "@/lib/photos";
import { shopTypes, type ShopTypeSlug } from "@/lib/seller/form-shared";
import { formatExpirationDate, formatShopDateTime, shopDayLabel } from "@/lib/time";
import { distanceToShop, nearestFirst } from "./distance";
import { PAGE_SIZE } from "./paging";

/** Buyers filter by exactly the shop types that sellers choose from. */
export type FoodCategory = ShopTypeSlug;
export const foodCategories: readonly { slug: FoodCategory; label: string }[] = shopTypes;

export type FoodShop = {
  name: string;
  category: string;
  address: string;
};

export type FoodListing = {
  id: string;
  shopId: string;
  /** Null when the buyer's or the shop's location isn't known. */
  distanceMeters: number | null;
  name: string;
  /** Optional best-before date in Myanmar time, e.g. "Dec 30" or "today". Null when not given. */
  expirationDate: string | null;
  /** Prices in kyats. Both are null for free food. */
  price: number | null;
  originalPrice: number | null;
  quantityLeft: number;
  /** Myanmar time, e.g. "8:30 PM", with the date when it isn't today. */
  pickupUntil: string;
  /** "Today", "Tomorrow" or "Dec 27". */
  pickupDay: string;
  /** The exact pick-up deadline, for the countdown. */
  pickupUntilIso: string;
  /** Not sold out, but no longer on offer (e.g. the pick-up time has passed). */
  ended: boolean;
  updatedLabel: string;
  /** Written by the shop. Empty when the shop listed none. */
  allergens: string[];
  /** Set once the last item is taken. */
  soldOutAt: string | null;
  /** Address of the cover photo; null shows the placeholder. */
  photoUrl?: string | null;
  /** Attached by the DB loaders so cards and detail pages can show the shop. */
  shop?: FoodShop;
};

/** A UI-ready listing with the shop details rendered next to it. */
export type FoodListingWithShop = FoodListing & { shop: FoodShop };

export type FoodTab = "discount" | "free";

export type FoodFilters = {
  tab: FoodTab;
  category: FoodCategory | "all";
  query: string;
};

type SearchParams = Record<string, string | string[] | undefined>;

type ListingRow = typeof listingsTable.$inferSelect;
type ShopRow = typeof shops.$inferSelect;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Reads `?tab=free&category=bakery&q=bread`, falling back to defaults. */
export function parseFoodFilters(searchParams: SearchParams): FoodFilters {
  const tab = firstValue(searchParams.tab) === "free" ? "free" : "discount";
  const category = firstValue(searchParams.category);
  const isKnownCategory = foodCategories.some(({ slug }) => slug === category);

  return {
    tab,
    category: isKnownCategory ? (category as FoodCategory) : "all",
    query: firstValue(searchParams.q)?.trim() ?? "",
  };
}

/** Builds a home URL, leaving out values that are already the default. */
export function foodFiltersHref({ tab, category, query }: FoodFilters) {
  const params = new URLSearchParams();
  if (tab !== "discount") params.set("tab", tab);
  if (category !== "all") params.set("category", category);
  if (query) params.set("q", query);

  const search = params.toString();
  return search ? `/?${search}` : "/";
}

export function categoryLabel(category: string) {
  return foodCategories.find(({ slug }) => slug === category)?.label ?? "";
}

export function isFree(listing: Pick<FoodListing, "price">) {
  return listing.price === null;
}

export function isSoldOut(listing: Pick<FoodListing, "quantityLeft">) {
  return listing.quantityLeft <= 0;
}

/** Shop details are embedded in every listing returned by the loaders. */
export function shopFor(listing: FoodListing): FoodShop {
  return listing.shop ?? { name: "", category: "", address: "" };
}

function timeLabel(value: Date | string | null): string | null {
  if (!value) return null;
  return formatShopDateTime(new Date(value));
}

function updatedLabel(value: Date): string {
  const minutes = Math.max(0, Math.round((Date.now() - value.getTime()) / 60000));
  if (minutes < 1) return "Updated just now";
  if (minutes < 60) return `Updated ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Updated ${hours} h ago`;
  return `Updated ${Math.round(hours / 24)} d ago`;
}

function toFoodListing(listing: ListingRow, shop: ShopRow, buyerCoords?: { latitude: number; longitude: number }): FoodListingWithShop {
  return {
    id: listing.id,
    shopId: listing.shopId,
    distanceMeters: distanceToShop(buyerCoords, shop),
    name: listing.name,
    expirationDate: listing.expirationDate ? formatExpirationDate(listing.expirationDate) : null,
    price: listing.kind === "free" || listing.price === null ? null : Number(listing.price),
    originalPrice: listing.originalPrice === null ? null : Number(listing.originalPrice),
    quantityLeft: Number(listing.quantityLeft),
    pickupUntil: timeLabel(listing.pickupUntil) ?? "",
    pickupDay: shopDayLabel(listing.pickupUntil),
    pickupUntilIso: listing.pickupUntil.toISOString(),
    ended: listing.quantityLeft > 0 && !isOnOffer(listing),
    updatedLabel: updatedLabel(new Date(listing.updatedAt)),
    allergens: listing.allergens ?? [],
    soldOutAt: timeLabel(listing.soldOutAt),
    shop: {
      name: shop.name,
      category: shop.category,
      address: shop.address,
    },
  };
}

/** Food one shop has on offer right now, ready for the buyer shop profile. */
export async function getListingsForShop(
  shopId: string,
  buyerCoords?: { latitude: number; longitude: number },
): Promise<FoodListingWithShop[]> {
  if (!isUuid(shopId)) return [];

  const db = getDb();
  const rows = await db
    .select({ listing: listingsTable, shop: shops })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(
      and(
        eq(listingsTable.shopId, shopId),
        eq(listingsTable.status, "available"),
        gt(listingsTable.quantityLeft, 0),
        gt(listingsTable.pickupUntil, sql`now()`),
        eq(shops.isApproved, true),
      ),
    );

  return attachListingPhotos(rows.map(({ listing, shop }) => toFoodListing(listing, shop, buyerCoords)));
}

/**
 * Looks up any listing a buyer may open: on offer, sold out or ended, but not
 * hidden. Cached per render, so the page and its title share one read.
 */
export const findSoldOutFoodById = cache(async function findSoldOutFoodById(
  id: string,
  buyerCoords?: { latitude: number; longitude: number },
): Promise<FoodListingWithShop | null> {
  if (!isUuid(id)) return null;

  const db = getDb();
  const rows = await db
    .select({ listing: listingsTable, shop: shops })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(eq(listingsTable.id, id))
    .limit(1);

  if (rows.length === 0) return null;
  const { listing, shop } = rows[0];
  if (listing.status === "archived" || !shop.isApproved) return null;
  const [food] = await attachListingPhotos([toFoodListing(listing, shop, buyerCoords)]);
  return food;
});

/** Nearest first when the buyer's location is known; newest first otherwise and for ties. */
function feedOrder(buyerCoords?: { latitude: number; longitude: number }): SQL[] {
  // The id makes the order exact, so pages never repeat or skip an item.
  const newest = [desc(listingsTable.createdAt), desc(listingsTable.id)];
  return buyerCoords ? [nearestFirst(buyerCoords), ...newest] : newest;
}

/** Other food still available, nearest first (or newest, without a location), for the sold-out screen. */
export async function findSimilarFood(
  listingOrId: FoodListing | string,
  limit: number,
  buyerCoords?: { latitude: number; longitude: number },
): Promise<FoodListingWithShop[]> {
  const id = typeof listingOrId === "string" ? listingOrId : listingOrId.id;
  if (!isUuid(id)) return [];

  const db = getDb();
  const rows = await db
    .select({ listing: listingsTable, shop: shops })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(
      and(
        eq(listingsTable.status, "available"),
        gt(listingsTable.quantityLeft, 0),
        gt(listingsTable.pickupUntil, sql`now()`),
        eq(shops.isApproved, true),
        ne(listingsTable.id, id),
      ),
    )
    .orderBy(...feedOrder(buyerCoords))
    .limit(limit);

  return attachListingPhotos(rows.map(({ listing, shop }) => toFoodListing(listing, shop, buyerCoords)));
}

/** Food still available to pick up, per tab, for the tab counters. */
export async function availableCounts(
  filters: Pick<FoodFilters, "category" | "query">,
): Promise<Record<FoodTab, number>> {
  const db = getDb();

  const baseConditions = [
    eq(listingsTable.status, "available"),
    gt(listingsTable.quantityLeft, 0),
    gt(listingsTable.pickupUntil, sql`now()`),
    eq(shops.isApproved, true),
  ];

  if (filters.category && filters.category !== "all") {
    baseConditions.push(eq(shops.category, filters.category));
  }
  if (filters.query) {
    baseConditions.push(
      (sql`(${ilike(listingsTable.name, `%${filters.query}%`)} or ${ilike(shops.name, `%${filters.query}%`)})` as unknown) as SQL,
    );
  }

  const [counts] = await db
    .select({
      free: sql<number>`count(*) filter (where ${listingsTable.kind} = 'free')`.mapWith(Number),
      discount: sql<number>`count(*) filter (where ${listingsTable.kind} = 'discount' and ${listingsTable.price} > 0)`.mapWith(Number),
    })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(and(...baseConditions));

  return { discount: counts?.discount ?? 0, free: counts?.free ?? 0 };
}

/** Available listings with tab, category, query, sort, limit, and offset. */
export async function findNearbyFood(
  filters: FoodFilters & { limit?: number; offset?: number },
  buyerCoords?: { latitude: number; longitude: number },
): Promise<FoodListingWithShop[]> {
  const conditions = [
    eq(listingsTable.status, "available"),
    gt(listingsTable.quantityLeft, 0),
    gt(listingsTable.pickupUntil, sql`now()`),
    eq(shops.isApproved, true),
  ];

  if (filters.tab === "free") {
    conditions.push(eq(listingsTable.kind, "free"));
  } else {
    conditions.push(eq(listingsTable.kind, "discount"));
    conditions.push(
      (sql`${listingsTable.price} IS NOT NULL AND ${listingsTable.price} > 0` as unknown) as SQL,
    );
  }

  if (filters.category !== "all") {
    conditions.push(eq(shops.category, filters.category));
  }
  if (filters.query) {
    conditions.push(
      (sql`(${ilike(listingsTable.name, `%${filters.query}%`)} or ${ilike(shops.name, `%${filters.query}%`)})` as unknown) as SQL,
    );
  }

  const db = getDb();
  const rows = await db
    .select({ listing: listingsTable, shop: shops })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(and(...conditions))
    .orderBy(...feedOrder(buyerCoords))
    .limit(filters.limit ?? PAGE_SIZE)
    .offset(filters.offset ?? 0);

  return attachListingPhotos(rows.map(({ listing, shop }) => toFoodListing(listing, shop, buyerCoords)));
}
