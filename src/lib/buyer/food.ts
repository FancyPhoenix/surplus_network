/**
 * Buyer food data boundary.
 *
 * Pages call the async loaders below; the pure helpers in this module keep the
 * shape that the finished buyer components expect (`FoodListing`).
 */

import { and, eq, gt, ilike, ne, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { listings as listingsTable, shops } from "@/db/schema";
import { isUuid } from "@/lib/api/validation";
import {
  foodCategories,
  type FoodCategory,
  type FoodListing,
  type FoodShop,
} from "./mock-data";

export type { FoodShop } from "./mock-data";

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
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function updatedLabel(value: Date): string {
  const minutes = Math.max(0, Math.round((Date.now() - value.getTime()) / 60000));
  if (minutes < 1) return "Updated just now";
  if (minutes < 60) return `Updated ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Updated ${hours} h ago`;
  return `Updated ${Math.round(hours / 24)} d ago`;
}

function toFoodListing(listing: ListingRow, shop: ShopRow): FoodListingWithShop {
  return {
    id: listing.id,
    shopId: listing.shopId,
    distanceMeters: 0,
    name: listing.name,
    price: listing.kind === "free" || listing.price === null ? null : Number(listing.price),
    originalPrice: listing.originalPrice === null ? null : Number(listing.originalPrice),
    quantityLeft: Number(listing.quantityLeft),
    pickupUntil: timeLabel(listing.pickupUntil) ?? "",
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

/** All listings for one shop, ready for the buyer shop profile. */
export async function getListingsForShop(shopId: string): Promise<FoodListingWithShop[]> {
  if (!isUuid(shopId)) return [];

  const db = getDb();
  const rows = await db
    .select({ listing: listingsTable, shop: shops })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(eq(listingsTable.shopId, shopId));

  return rows.map(({ listing, shop }) => toFoodListing(listing, shop));
}

/** Available listings, optionally narrowed by shop or active/category filter. */
export async function getAvailableListings(
  filters?: Pick<FoodFilters, "category" | "query">,
): Promise<FoodListingWithShop[]> {
  const db = getDb();
  const conditions = [
    eq(listingsTable.status, "available"),
    gt(listingsTable.quantityLeft, 0),
  ];

  if (filters?.category && filters.category !== "all") {
    conditions.push(eq(shops.category, filters.category));
  }
  if (filters?.query) {
    conditions.push(ilike(listingsTable.name, `%${filters.query}%`));
  }

  const rows = await db
    .select({ listing: listingsTable, shop: shops })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(and(...conditions));

  return rows.map(({ listing, shop }) => toFoodListing(listing, shop));
}

export async function findFoodById(id: string): Promise<FoodListingWithShop | null> {
  if (!isUuid(id)) return null;

  const db = getDb();
  const rows = await db
    .select({ listing: listingsTable, shop: shops })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(eq(listingsTable.id, id))
    .limit(1);

  return rows.length === 0 ? null : toFoodListing(rows[0].listing, rows[0].shop);
}

/** Other food still available, nearest first, for the sold-out screen. */
export async function findSimilarFood(
  listingOrId: FoodListing | string,
  limit: number,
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
        ne(listingsTable.id, id),
      ),
    )
    .limit(limit);

  return rows.map(({ listing, shop }) => toFoodListing(listing, shop));
}

function matchesFilters(listing: FoodListingWithShop, filters: Pick<FoodFilters, "query">) {
  const needle = filters.query.toLowerCase();
  return (
    !needle ||
    listing.name.toLowerCase().includes(needle) ||
    listing.shop.name.toLowerCase().includes(needle)
  );
}

function listingsForTab(tab: FoodTab, items: FoodListingWithShop[]) {
  return items.filter((listing) =>
    tab === "free" ? isFree(listing) : !isFree(listing),
  );
}

/** Food still available to pick up, per tab, for the tab counters. */
export async function availableCounts(
  filters: Pick<FoodFilters, "query">,
): Promise<Record<FoodTab, number>> {
  const items = await getAvailableListings();
  const count = (tab: FoodTab) =>
    listingsForTab(tab, items).filter(
      (listing) => !isSoldOut(listing) && matchesFilters(listing, filters),
    ).length;

  return { discount: count("discount"), free: count("free") };
}

/** Nearest first, with sold-out food moved to the end. */
export async function findNearbyFood(
  filters: FoodFilters,
): Promise<FoodListingWithShop[]> {
  const conditions = [eq(listingsTable.status, "available")];
  if (filters.category !== "all") {
    conditions.push(eq(shops.category, filters.category));
  }
  if (filters.query) {
    conditions.push(
      sql`(${ilike(listingsTable.name, `%${filters.query}%`)} or ${ilike(shops.name, `%${filters.query}%`)})`,
    );
  }

  const db = getDb();
  const rows = await db
    .select({ listing: listingsTable, shop: shops })
    .from(listingsTable)
    .innerJoin(shops, eq(listingsTable.shopId, shops.id))
    .where(and(...conditions));

  return rows
    .map(({ listing, shop }) => toFoodListing(listing, shop))
    .sort(
      (a, b) =>
        Number(isSoldOut(a)) - Number(isSoldOut(b)) ||
        a.distanceMeters - b.distanceMeters,
    );
}
