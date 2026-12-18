/**
 * Buyer shop data access boundary.
 *
 * The UI talks only to `shopRepository` through the types in this module.
 * The current implementation returns demo data from `mock-data.ts`; when the
 * backend is ready, replace the two method bodies with API/database calls and
 * keep the return shapes unchanged.
 */

import { formatDistance } from "@/lib/format";
import { categoryLabel, isSoldOut } from "./food";
import {
  foodCategories,
  foodListings,
  shops,
  type FoodCategory,
  type FoodListing,
} from "./mock-data";

export type ShopCategoryFilter = FoodCategory | "all";

export type ShopFilters = {
  query: string;
  category: ShopCategoryFilter;
};

export type ShopSummary = {
  id: string;
  name: string;
  category: FoodCategory;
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
  listings: FoodListing[];
};

type DemoShopDetails = {
  distanceMeters: number;
  availableCount: number;
  approved: boolean;
  mealsRescued: number;
};

/** Demo values mirror the Figma screens. Replace with backend fields later. */
const demoShopDetails: Record<string, DemoShopDetails> = {
  "shwe-bakery": {
    distanceMeters: 350,
    availableCount: 3,
    approved: true,
    mealsRescued: 186,
  },
  "golden-tea-house": {
    distanceMeters: 600,
    availableCount: 1,
    approved: true,
    mealsRescued: 74,
  },
  "daw-myas-kitchen": {
    distanceMeters: 750,
    availableCount: 2,
    approved: true,
    mealsRescued: 112,
  },
  "happy-mart": {
    distanceMeters: 900,
    availableCount: 6,
    approved: true,
    mealsRescued: 231,
  },
  "ko-zaw-fruit-stall": {
    distanceMeters: 1100,
    availableCount: 1,
    approved: true,
    mealsRescued: 39,
  },
  "sweet-corner-cakes": {
    distanceMeters: 1500,
    availableCount: 0,
    approved: true,
    mealsRescued: 58,
  },
};

/** Chips shown on the shops screen, in design order. */
export const shopCategoryChips: {
  slug: ShopCategoryFilter;
  label: string;
}[] = [
  { slug: "all", label: "All" },
  ...foodCategories
    .filter(({ slug }) => slug !== "cake-shop")
    .map(({ slug, label }) => ({ slug, label })),
];

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Reads `?q=bakery&category=bakery`, falling back to defaults. */
export function parseShopFilters(searchParams: SearchParams): ShopFilters {
  const category = firstValue(searchParams.category);
  const isKnownCategory = foodCategories.some(({ slug }) => slug === category);

  return {
    query: firstValue(searchParams.q)?.trim() ?? "",
    category: isKnownCategory ? (category as FoodCategory) : "all",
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

function toShopSummary(id: string, details: DemoShopDetails): ShopSummary | null {
  const shop = shops[id];
  if (!shop) return null;

  return {
    id: shop.id,
    name: shop.name,
    category: shop.category,
    categoryLabel: categoryLabel(shop.category),
    distanceMeters: details.distanceMeters,
    distance: formatDistance(details.distanceMeters),
    availableCount: details.availableCount,
    approved: details.approved,
  };
}

function listDemoShops({ query, category }: ShopFilters): ShopSummary[] {
  const needle = query.toLowerCase();

  return Object.entries(demoShopDetails)
    .map(([id, details]) => toShopSummary(id, details))
    .filter((shop): shop is ShopSummary => shop !== null)
    .filter((shop) => category === "all" || shop.category === category)
    .filter(
      (shop) =>
        !needle ||
        shop.name.toLowerCase().includes(needle) ||
        shop.categoryLabel.toLowerCase().includes(needle),
    )
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

function getDemoShopProfile(shopId: string): ShopProfileData | undefined {
  const shop = shops[shopId];
  const details = demoShopDetails[shopId];

  if (!shop || !details) return undefined;

  const listings = foodListings.filter(
    (listing) => listing.shopId === shopId && !isSoldOut(listing),
  );

  return {
    id: shop.id,
    name: shop.name,
    category: categoryLabel(shop.category),
    approved: details.approved,
    mealsRescued: details.mealsRescued,
    address: shop.address,
    distance: formatDistance(details.distanceMeters),
    listings,
  };
}

/**
 * The only shop data source used by buyer pages.
 * Swap these two methods for backend calls when the APIs are available.
 */
export const shopRepository = {
  async list(filters: ShopFilters = { query: "", category: "all" }) {
    return listDemoShops(filters);
  },
  async getProfile(shopId: string) {
    return getDemoShopProfile(shopId);
  },
};

/** Shop IDs with demo profile data, used for static generation. */
export const demoShopIds = Object.keys(demoShopDetails);
