/**
 * Buyer shop data access boundary.
 *
 * The UI talks only to `shopRepository` through the types in this module.
 * Implementation now reads from the database via Drizzle; demo data is gone.
 */

import { formatDistance } from "@/lib/format";
import { isUuid } from "@/lib/api/validation";
import { getDb } from "@/db";
import { shops, listings } from "@/db/schema";
import { eq, and, ilike, count, sql, type SQL } from "drizzle-orm";
import { categoryLabel, getListingsForShop, type FoodListingWithShop } from "./food";

export type ShopCategoryFilter = string | "all";

export type ShopFilters = {
  query: string;
  category: ShopCategoryFilter;
};

export type ShopSummary = {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  distanceMeters: number;
  distance: string;
  availableCount: number;
  approved: boolean;
};

export type ShopProfileData = {
  id: string;
  name: string;
  category: string;
  approved: boolean;
  mealsRescued: number;
  address: string;
  distance: string;
  listings: FoodListingWithShop[];
};

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Reads `?q=bakery&category=bakery`, falling back to defaults. */
export function parseShopFilters(searchParams: SearchParams): ShopFilters {
  const category = firstValue(searchParams.category);
  return {
    query: firstValue(searchParams.q)?.trim() ?? "",
    category: category ?? "all",
  };
}

/** Builds a shops URL, leaving out values that are already the default. */
export function shopFiltersHref({ query, category }: ShopFilters) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category !== "all") params.set("category", category);

  const search = params.toString();
  return search ? `/shops?${search}` : "/shops";
}

/** Chips shown on the shops screen, in design order. */
export const shopCategoryChips: {
  slug: ShopCategoryFilter;
  label: string;
}[] = [
  { slug: "all", label: "All" },
  { slug: "bakery", label: "Bakery" },
  { slug: "restaurant", label: "Restaurant" },
  { slug: "grocery", label: "Grocery" },
  { slug: "tea-shop", label: "Tea shop" },
  { slug: "cake-shop", label: "Cake shop" },
  { slug: "other", label: "Other" },
];

function toShopSummary(shop: { id: string; name: string; category: string; isApproved: boolean }, availableCount: number): ShopSummary {
  return {
    id: shop.id,
    name: shop.name,
    category: shop.category,
    categoryLabel: categoryLabel(shop.category),
    distanceMeters: 0,
    distance: formatDistance(0),
    availableCount,
    approved: shop.isApproved,
  };
}

async function listShopsFromDb({ query, category }: ShopFilters): Promise<ShopSummary[]> {
  const db = getDb();

  const conditions: SQL[] = [eq(shops.isActive, true)];

  if (category !== "all") {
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
    })
    .from(shops)
    .where(and(...conditions));

  const listingsPerShop = await db
    .select({
      shopId: listings.shopId,
      count: count(),
    })
    .from(listings)
    .where(and(eq(listings.status, "available"), sql`${listings.quantityLeft} > 0`))
    .groupBy(listings.shopId);

  const countsMap = new Map<string, number>();
  for (const row of listingsPerShop) {
    countsMap.set(row.shopId, Number(row.count));
  }

  return allShops
    .map((shop) => toShopSummary(shop, countsMap.get(shop.id) ?? 0))
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

async function getShopProfileFromDb(shopId: string): Promise<ShopProfileData | undefined> {
  if (!isUuid(shopId)) return undefined;

  const db = getDb();

  const shop = await db
    .select({
      id: shops.id,
      name: shops.name,
      category: shops.category,
      isApproved: shops.isApproved,
      address: shops.address,
    })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) return undefined;

  const shopListings = await getListingsForShop(shopId);

  return {
    id: shop[0].id,
    name: shop[0].name,
    category: shop[0].category,
    approved: shop[0].isApproved,
    mealsRescued: 0,
    address: shop[0].address,
    distance: formatDistance(0),
    listings: shopListings,
  };
}

/** The only shop data source used by buyer pages. */
export const shopRepository = {
  async list(filters: ShopFilters = { query: "", category: "all" }) {
    return listShopsFromDb(filters);
  },
  async getProfile(shopId: string) {
    return getShopProfileFromDb(shopId);
  },
};

/** Shop IDs with profile data, used for static generation. */
export const demoShopIds: string[] = [];
