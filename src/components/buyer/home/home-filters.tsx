import Link from "next/link";
import {
  foodFiltersHref,
  type FoodFilters,
  type FoodTab,
} from "@/lib/buyer/food";
import { foodCategories } from "@/lib/buyer/mock-data";

const tabs: { tab: FoodTab; label: string }[] = [
  { tab: "discount", label: "Discount" },
  { tab: "free", label: "Free" },
];

const chips = [{ slug: "all", label: "All" } as const, ...foodCategories];

type HomeFiltersProps = {
  filters: FoodFilters;
  counts: Record<FoodTab, number>;
};

/** Discount / Free tabs and the category chips. Each one is a link, so filters live in the URL. */
export function HomeFilters({ filters, counts }: HomeFiltersProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
      <nav
        aria-label="Food type"
        className="flex gap-1 rounded-2xl border border-ink-200 bg-white p-1 lg:shrink-0"
      >
        {tabs.map(({ tab, label }) => {
          const active = filters.tab === tab;

          return (
            <Link
              key={tab}
              href={foodFiltersHref({ ...filters, tab })}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.75 text-body font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 lg:flex-none lg:px-5.5 lg:py-2.5 ${
                active
                  ? "bg-brand-600 text-white"
                  : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
              }`}
            >
              {label}
              <span
                className={`rounded-full px-1.75 py-px text-micro font-extrabold ${
                  active ? "bg-brand-700 text-white" : "bg-brand-100 text-brand-700"
                }`}
              >
                {counts[tab]}
                <span className="sr-only"> available</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <nav aria-label="Shop category">
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:px-0">
          {chips.map(({ slug, label }) => {
            const active = filters.category === slug;

            return (
              <li key={slug} className="shrink-0">
                <Link
                  href={foodFiltersHref({ ...filters, category: slug })}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-full border px-3.5 py-1.75 text-body-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 lg:py-2 ${
                    active
                      ? "border-ink-900 bg-ink-900 text-white"
                      : "border-ink-200 bg-white text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
