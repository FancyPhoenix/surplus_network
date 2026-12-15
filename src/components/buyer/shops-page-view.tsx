"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Store } from "lucide-react";
import type { ShopListItem } from "@/types/buyer";
import { BuyerTopNav } from "@/components/buyer/buyer-top-nav";
import { ShopListCard } from "@/components/buyer/shop-list-card";
import { cn } from "@/lib/utils";

type ShopsPageViewProps = {
  shops: ShopListItem[];
  categories: readonly string[];
  locationLabel?: string;
  title?: string;
  subtitle?: string;
  /** Base path for shop profile links (real route can be wired later). */
  profileHrefBase?: string;
};

export function ShopsPageView({
  shops,
  categories,
  locationLabel = "Sanchaung, Yangon",
  title = "Shops near you",
  subtitle = "Sanchaung, Yangon · nearest first · approved shops only",
  profileHrefBase = "/shop-profile",
}: ShopsPageViewProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(categories[0] ?? "All");

  const filteredShops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shops.filter((shop) => {
      const matchesCategory = activeCategory === "All" || shop.category === activeCategory;
      const matchesQuery =
        !q ||
        shop.name.toLowerCase().includes(q) ||
        shop.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query, shops]);

  return (
    <main className="min-h-screen bg-[#F4F7F5]">
      <div className="hidden md:block">
        <BuyerTopNav active="shops" locationLabel={locationLabel} />
      </div>

      {/* Mobile header (matches mobile Figma structure) */}
      <div className="border-b border-[#E2E9E5] bg-white md:hidden">
        <div className="px-4 pb-4 pt-3">
          <div className="flex items-center justify-between text-[#13211A]">
            <p className="text-[14px] font-bold">9:41</p>
            <p className="text-[12px] font-bold">5G  100%</p>
          </div>
          <div className="mt-4">
            <h1 className="text-[24px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#13211A]">{title}</h1>
            <p className="mt-1 text-[13px] font-medium text-[#5B6B63]">Sanchaung, Yangon · nearest first</p>
          </div>
          <label className="mt-4 flex items-center gap-[10px] rounded-[14px] bg-[#F4F7F5] px-[14px] py-[13px] text-[#93A29A] ring-1 ring-transparent focus-within:ring-[#0F8A4F]/20">
            <Search className="size-[18px]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shops"
              className="w-full bg-transparent text-[14px] font-medium text-[#13211A] outline-none placeholder:text-[#93A29A]"
              aria-label="Search shops"
            />
          </label>
          <div className="mt-4 -mx-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex min-w-max gap-2">
              {categories.map((category) => {
                const active = category === activeCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "rounded-full px-[14px] py-[7px] text-[13px] font-semibold transition-colors",
                      active
                        ? "bg-[#13211A] text-white"
                        : "border border-[#E2E9E5] bg-white text-[#5B6B63] hover:border-[#CFE3D8]",
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-4 md:px-6 md:pb-12 md:pt-8 xl:px-[120px]">
        {/* Desktop header/content intro */}
        <div className="hidden md:block">
          <h1 className="text-[32px] font-extrabold leading-[1.2] tracking-[-0.02em] text-[#13211A]">{title}</h1>
          <p className="mt-2 text-[15px] font-medium text-[#5B6B63]">{subtitle}</p>

          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => {
                const active = category === activeCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "rounded-full px-[15px] py-2 text-[14px] transition-colors",
                      active
                        ? "bg-[#13211A] font-semibold text-white"
                        : "border border-[#E2E9E5] bg-white font-semibold text-[#5B6B63] hover:border-[#CFE3D8] hover:text-[#13211A]",
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <label className="flex w-full max-w-[360px] items-center gap-2 rounded-xl border border-[#E2E9E5] bg-white px-3 py-2.5 text-[#93A29A]">
              <SlidersHorizontal className="size-4" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter shops"
                className="w-full bg-transparent text-[14px] font-medium text-[#13211A] outline-none placeholder:text-[#93A29A]"
                aria-label="Filter shops"
              />
            </label>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:mt-6 md:gap-6 lg:grid-cols-2">
          {filteredShops.map((shop) => (
            <ShopListCard key={shop.id} shop={shop} href={`${profileHrefBase}?shop=${encodeURIComponent(shop.slug)}`} />
          ))}
        </div>

        {filteredShops.length === 0 ? (
          <div className="mt-6 rounded-[20px] border border-dashed border-[#D5E2DB] bg-white p-10 text-center">
            <p className="text-[16px] font-bold text-[#13211A]">No shops found</p>
            <p className="mt-2 text-[14px] text-[#5B6B63]">Try a different category or search term.</p>
          </div>
        ) : null}
      </div>

      {/* Mobile bottom nav (matches mobile Figma) */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[#E2E9E5] bg-white/95 backdrop-blur md:hidden" aria-label="Buyer bottom navigation">
        <div className="mx-auto grid max-w-[560px] grid-cols-3 px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2">
          <a href="/food" className="flex flex-col items-center gap-1 py-2 text-[#7A8A83]">
            <span className="inline-block size-[18px] rounded-[5px] border border-current" aria-hidden="true" />
            <span className="text-[11px] font-semibold">Home</span>
          </a>
          <a href="/shops" className="flex flex-col items-center gap-1 py-2 text-[#0B6B3D]" aria-current="page">
            <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[#E4F5EC]">
              <Store className="size-[18px]" />
            </span>
            <span className="text-[11px] font-extrabold">Shops</span>
          </a>
          <a href="/shop-profile" className="flex flex-col items-center gap-1 py-2 text-[#7A8A83]">
            <span className="inline-block size-[18px] rounded-full border border-current" aria-hidden="true" />
            <span className="text-[11px] font-semibold">Profile</span>
          </a>
        </div>
      </nav>
    </main>
  );
}
