import { ChevronRight, CircleCheck, Store } from "lucide-react";
import Link from "next/link";
import { StoredPhoto } from "@/components/stored-photo";
import type { ShopSummary } from "@/lib/buyer/shops";

/** One shop in the buyer shops list. */
export function ShopRow({ shop }: { shop: ShopSummary }) {
  const hasFood = shop.availableCount > 0;

  return (
    <Link
      href={`/shops/${shop.id}`}
      className={`flex items-center gap-3 rounded-card border border-ink-200 bg-white p-3.5 shadow-card transition-colors hover:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${hasFood ? "" : "opacity-75"}`}
    >
      <span
        className={`relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl ${hasFood ? "bg-brand-100 text-brand-600" : "bg-ink-100 text-ink-400"}`}
      >
        {shop.photoUrl ? (
          <StoredPhoto src={shop.photoUrl} sizes="56px" />
        ) : (
          <Store aria-hidden="true" className="size-6.5" />
        )}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[0.9375rem]/normal font-extrabold text-ink-900">
            {shop.name}
          </span>
          {shop.approved ? (
            <CircleCheck
              role="img"
              aria-label="Approved shop"
              className="size-3.25 shrink-0 text-brand-600"
            />
          ) : null}
        </span>

        <span className="text-caption font-medium text-ink-600">
          {[shop.categoryLabel, shop.distance].filter(Boolean).join(" · ")}
        </span>

        <span
          className={`w-fit rounded-full px-2.25 py-0.75 text-micro font-bold ${hasFood ? "bg-brand-100 text-brand-700" : "bg-ink-100 text-ink-400"}`}
        >
          {hasFood
            ? `${shop.availableCount} items available`
            : "No food right now"}
        </span>
      </span>

      <ChevronRight aria-hidden="true" className="size-4.5 shrink-0 text-ink-400" />
    </Link>
  );
}
