import Link from "next/link";
import { FoodCard } from "@/components/buyer/food-card";
import { HomeFilters } from "@/components/buyer/home/home-filters";
import { HomeHero } from "@/components/buyer/home/home-hero";
import { ShowMore } from "@/components/buyer/show-more";
import { getBuyerProfile } from "@/lib/buyer/profile";
import { getCurrentBuyerCoordinates } from "@/lib/buyer/context";
import {
  availableCounts,
  findNearbyFood,
  foodFiltersHref,
  parseFoodFilters,
} from "@/lib/buyer/food";
import { parseShown, showMoreHref } from "@/lib/buyer/paging";

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const filters = parseFoodFilters(params);
  const shown = parseShown(params.show);
  const buyerCoords = await getCurrentBuyerCoordinates();
  const [listings, counts, buyer] = await Promise.all([
    findNearbyFood({ ...filters, limit: shown }, buyerCoords ?? undefined),
    availableCounts(filters),
    getBuyerProfile(),
  ]);
  const order = buyerCoords
    ? `Nearest to ${buyer.locationLabel || "you"} first`
    : "Newest first";

  // Keep the active tab and category when searching.
  const keepParams: Record<string, string> = {};
  if (filters.tab !== "discount") keepParams.tab = filters.tab;
  if (filters.category !== "all") keepParams.category = filters.category;

  return (
    <div className="flex flex-col gap-4 lg:gap-8">
      <HomeHero
        query={filters.query}
        keepParams={keepParams}
        mealsRescuedThisMonth={buyer.mealsRescuedThisMonth}
      />

      <div className="flex flex-col gap-4 lg:gap-6">
        <HomeFilters filters={filters} counts={counts} />

        <section aria-labelledby="nearby-food" className="flex flex-col gap-4 lg:gap-6">
          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h2
                id="nearby-food"
                className="text-title text-ink-900 lg:text-[1.375rem] lg:leading-7"
              >
                {filters.tab === "free" ? "Free food nearby" : "Nearby food"}
              </h2>
              <p className="text-caption font-medium text-ink-600 lg:text-body-sm">
                <span className="lg:hidden">
                  Food will be removed when sold out or time ends
                </span>
                <span className="hidden lg:inline">
                  {order} · removed when sold out or time ends
                </span>
              </p>
            </div>
            <p className="hidden shrink-0 items-center gap-1.5 text-body-sm font-bold text-brand-700 lg:flex">
              <span aria-hidden="true" className="size-2 rounded-full bg-brand-500" />
              Live
            </p>
          </div>

          {listings.length > 0 ? (
            <ul className="grid gap-4 lg:grid-cols-3 lg:gap-6">
              {listings.map((listing) => (
                <li key={listing.id}>
                  <FoodCard listing={listing} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-card border border-ink-200 bg-white p-6 text-center">
              <p className="text-body-lg font-bold">No food found</p>
              <p className="text-body-sm text-ink-600">
                {filters.query
                  ? `Nothing nearby matches “${filters.query}”.`
                  : "Nothing nearby right now. Check back later."}
              </p>
              {(filters.query || filters.category !== "all") && (
                <Link
                  href={foodFiltersHref({ ...filters, category: "all", query: "" })}
                  scroll={false}
                  className="rounded-btn border-[1.5px] border-brand-600 px-4 py-2.5 text-body-lg font-bold text-brand-700 hover:bg-brand-50"
                >
                  Clear filters
                </Link>
              )}
            </div>
          )}
          {counts[filters.tab] > listings.length && (
            <ShowMore href={showMoreHref(foodFiltersHref(filters), shown)} />
          )}
        </section>
      </div>
    </div>
  );
}
