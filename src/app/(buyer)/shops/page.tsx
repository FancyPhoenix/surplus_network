import type { Metadata } from "next";
import Link from "next/link";
import { SearchForm } from "@/components/buyer/search-form";
import { ShopRow } from "@/components/buyer/shop-row";
import { ShowMore } from "@/components/buyer/show-more";
import {
  parseShopFilters,
  shopCategoryChips,
  shopFiltersHref,
  shopRepository,
} from "@/lib/buyer/shops";
import { getCurrentBuyerCoordinates } from "@/lib/buyer/context";
import { parseShown, showMoreHref } from "@/lib/buyer/paging";
import { getHeaderInfo } from "@/lib/buyer/profile";

export const metadata: Metadata = { title: "Shops | Surplus Network" };

export default async function ShopsPage({ searchParams }: PageProps<"/shops">) {
  const params = await searchParams;
  const filters = parseShopFilters(params);
  const shown = parseShown(params.show);
  const buyerCoords = await getCurrentBuyerCoordinates();
  const { shops, hasMore } = await shopRepository.list(filters, buyerCoords ?? undefined, shown);
  const { locationLabel } = await getHeaderInfo();
  const nearest = `Nearest to ${locationLabel || "your location"} first`;

  const keepParams: Record<string, string> =
    filters.category === "all" ? {} : { category: filters.category };

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {/* Figma: on phones the title, search and chips sit on a white band above the grey list. */}
      <div className="flex flex-col gap-4 max-lg:-mx-4 max-lg:-mt-8 max-lg:border-b max-lg:border-ink-200 max-lg:bg-white max-lg:px-4 max-lg:pt-6 max-lg:pb-4 lg:gap-6">
        <section className="flex flex-col gap-3.5 lg:gap-2">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-h1-mobile text-ink-900 lg:text-[1.875rem]/normal lg:font-extrabold">
              Shops near you
            </h1>
            <p className="text-body-sm text-ink-600 lg:text-body">
              {buyerCoords ? (
                <>
                  <span className="lg:hidden">{nearest}</span>
                  <span className="hidden lg:inline">
                    {nearest} · approved shops only
                  </span>
                </>
              ) : (
                <>
                  <Link
                    href="/profile/location"
                    className="font-bold text-brand-700 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                  >
                    Set your location
                  </Link>{" "}
                  to see the nearest shops first
                  <span className="hidden lg:inline">
                    {" "}
                    · approved shops only
                  </span>
                </>
              )}
            </p>
          </div>
          <SearchForm
            variant="field"
            action="/shops"
            query={filters.query}
            keepParams={keepParams}
            placeholder="Search shops"
            screenReaderLabel="Search shops"
            className="lg:max-w-105"
          />
        </section>

        <div
          role="group"
          aria-label="Filter shops by category"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {shopCategoryChips.map(({ slug, label }) => {
            const active = filters.category === slug;

            return (
              <Link
                key={slug}
                href={shopFiltersHref({ query: filters.query, category: slug })}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full border px-3.5 py-1.75 text-body-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${active ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white text-ink-600 hover:text-ink-900"}`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>

      {shops.length > 0 ? (
        <ul className="grid gap-3 lg:grid-cols-2 lg:gap-6">
          {shops.map((shop) => (
            <li key={shop.id}>
              <ShopRow shop={shop} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-card border border-ink-200 bg-white p-6 text-center">
          <p className="text-body-lg font-bold">No shops found</p>
          <p className="text-body-sm text-ink-600">
            Try another name or category.
          </p>
          <Link
            href="/shops"
            scroll={false}
            className="rounded-btn border-[1.5px] border-brand-600 px-4 py-2.5 text-body-lg font-bold text-brand-700 hover:bg-brand-50"
          >
            Clear filters
          </Link>
        </div>
      )}
      {hasMore && <ShowMore href={showMoreHref(shopFiltersHref(filters), shown)} />}
    </div>
  );
}
