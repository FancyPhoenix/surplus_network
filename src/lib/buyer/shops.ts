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
import { eq, and, ilike, count, sql, type SQL, gt } from "drizzle-orm";
import {
  byDistance,
  categoryLabel,
  foodCategories,
  getListingsForShop,
  type FoodListingWithShop,
} from "./food";
import { shopPhotoUrl } from "@/lib/photos";
import { isCurrentShop } from "@/lib/seller/context";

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
  /** Null when the buyer's or the shop's location isn't known. */
  distanceMeters: number | null;
  distance: string | null;
  availableCount: number;
  approved: boolean;
  /** Short-lived signed URL of the shop photo; null shows the placeholder. */
  photoUrl: string | null;
};

export type ShopProfileData = {
  id: string;
  name: string;
  category: string;
  approved: boolean;
  mealsRescued: number;
  address: string;
  /** Null when the buyer's or the shop's location isn't known. */
  distance: string | null;
  listings: FoodListingWithShop[];
  /** Short-lived signed URL of the shop photo; null shows the placeholder. */
  photoUrl: string | null;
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
  ...foodCategories,
];

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function toShopSummary(shop: { id: string; name: string; category: string; isApproved: boolean; latitude: string | null; longitude: string | null }, availableCount: number, photoUrl: string | null, buyerCoords?: { latitude: number; longitude: number }): ShopSummary {
  let distanceMeters: number | null = null;
  if (buyerCoords && shop.latitude !== null && shop.longitude !== null) {
    distanceMeters = haversineMeters(buyerCoords.latitude, buyerCoords.longitude, Number(shop.latitude), Number(shop.longitude));
  }
  return {
    id: shop.id,
    name: shop.name,
    category: shop.category,
    categoryLabel: categoryLabel(shop.category),
    distanceMeters,
    distance: distanceMeters === null ? null : formatDistance(distanceMeters),
    availableCount,
    approved: shop.isApproved,
    photoUrl,
  };
}

async function listShopsFromDb({ query, category }: ShopFilters, buyerCoords?: { latitude: number; longitude: number }): Promise<ShopSummary[]> {
  const db = getDb();

  const conditions: SQL[] = [eq(shops.isActive, true), eq(shops.isApproved, true)];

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
      latitude: shops.latitude,
      longitude: shops.longitude,
      photoUrl: shops.photoUrl,
    })
    .from(shops)
    .where(and(...conditions));

  const listingsPerShop = await db
    .select({
      shopId: listings.shopId,
      count: count(),
    })
    .from(listings)
    .where(and(eq(listings.status, "available"), sql`${listings.quantityLeft} > 0`, gt(listings.pickupUntil, sql`now()`)))
    .groupBy(listings.shopId);

  const countsMap = new Map<string, number>();
  for (const row of listingsPerShop) {
    countsMap.set(row.shopId, Number(row.count));
  }

  const summaries = await Promise.all(
    allShops.map(async (shop) =>
      toShopSummary(shop, countsMap.get(shop.id) ?? 0, await shopPhotoUrl(shop), buyerCoords),
    ),
  );
  return summaries.sort((a, b) => byDistance(a, b) || a.name.localeCompare(b.name));
}

async function getShopProfileFromDb(
  shopId: string,
  buyerCoords?: { latitude: number; longitude: number },
): Promise<ShopProfileData | undefined> {
  if (!isUuid(shopId)) return undefined;

  const db = getDb();

  const shop = await db
    .select({
      id: shops.id,
      name: shops.name,
      category: shops.category,
      isApproved: shops.isApproved,
      address: shops.address,
      latitude: shops.latitude,
      longitude: shops.longitude,
      photoUrl: shops.photoUrl,
    })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) return undefined;
  // Until it is approved, only the shop's own team can preview its page.
  if (!shop[0].isApproved && !(await isCurrentShop(shop[0].id))) return undefined;

  const shopListings = await getListingsForShop(shopId, buyerCoords);

  let distanceMeters: number | null = null;
  if (
    buyerCoords &&
    shop[0].latitude !== null &&
    shop[0].longitude !== null
  ) {
    distanceMeters = haversineMeters(
      buyerCoords.latitude,
      buyerCoords.longitude,
      Number(shop[0].latitude),
      Number(shop[0].longitude),
    );
  }

  return {
    id: shop[0].id,
    name: shop[0].name,
    category: shop[0].category,
    approved: shop[0].isApproved,
    mealsRescued: 0,
    address: shop[0].address,
    distance: distanceMeters === null ? null : formatDistance(distanceMeters),
    listings: shopListings,
    photoUrl: await shopPhotoUrl(shop[0]),
  };
}

/** The only shop data source used by buyer pages. */
export const shopRepository = {
  async list(filters: ShopFilters = { query: "", category: "all" }, buyerCoords?: { latitude: number; longitude: number }) {
    return listShopsFromDb(filters, buyerCoords);
  },
  async getProfile(shopId: string, buyerCoords?: { latitude: number; longitude: number }) {
    return getShopProfileFromDb(shopId, buyerCoords);
  },
};

/** Shop IDs with profile data, used for static generation. */
export const demoShopIds: string[] = [];
