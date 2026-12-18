import {
  foodCategories,
  foodListings,
  shops,
  type FoodCategory,
  type FoodListing,
} from "./mock-data";

export function shopFor(listing: FoodListing) {
  return shops[listing.shopId];
}

export function categoryLabel(category: FoodCategory) {
  return foodCategories.find(({ slug }) => slug === category)?.label ?? "";
}

export function findFoodById(id: string) {
  return foodListings.find((listing) => listing.id === id);
}

/** Other food still available, nearest first, for the sold-out screen. */
export function findSimilarFood(listing: FoodListing, limit: number) {
  return foodListings
    .filter((other) => other.id !== listing.id && !isSoldOut(other))
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
    .slice(0, limit);
}

export type FoodTab = "discount" | "free";

export type FoodFilters = {
  tab: FoodTab;
  category: FoodCategory | "all";
  query: string;
};

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Reads `?tab=free&category=bakery&q=bread`, falling back to defaults for anything unknown. */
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

export function isFree(listing: FoodListing) {
  return listing.price === null;
}

export function isSoldOut(listing: FoodListing) {
  return listing.quantityLeft === 0;
}

function listingsForTab(tab: FoodTab) {
  return foodListings.filter((listing) =>
    tab === "free" ? isFree(listing) : !isFree(listing),
  );
}

function matchesFilters(
  listing: FoodListing,
  { category, query }: Pick<FoodFilters, "category" | "query">,
) {
  const needle = query.toLowerCase();
  const shop = shopFor(listing);

  return (
    (category === "all" || shop.category === category) &&
    (!needle ||
      listing.name.toLowerCase().includes(needle) ||
      shop.name.toLowerCase().includes(needle))
  );
}

/**
 * Food still available to pick up, per tab, for the tab counters.
 * Follows the selected category and search so the numbers match the list.
 */
export function availableCounts(
  filters: Pick<FoodFilters, "category" | "query">,
): Record<FoodTab, number> {
  const count = (tab: FoodTab) =>
    listingsForTab(tab).filter(
      (listing) => !isSoldOut(listing) && matchesFilters(listing, filters),
    ).length;

  return { discount: count("discount"), free: count("free") };
}

/** Nearest first, with sold-out food moved to the end. */
export function findNearbyFood(filters: FoodFilters) {
  return listingsForTab(filters.tab)
    .filter((listing) => matchesFilters(listing, filters))
    .sort(
      (a, b) =>
        Number(isSoldOut(a)) - Number(isSoldOut(b)) ||
        a.distanceMeters - b.distanceMeters,
    );
}
