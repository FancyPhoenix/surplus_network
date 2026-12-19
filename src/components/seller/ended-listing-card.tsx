import Image from "next/image";
import Link from "next/link";
import type { EndedListing } from "@/lib/seller/shop-owner-home";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** One sold out or ended listing with a "Post again" action. */
export function EndedListingCard({ listing }: { listing: EndedListing }) {
  return (
    <article className="flex flex-col gap-3 rounded-card border border-ink-200 bg-white p-3.5 shadow-card">
      <div className="flex items-center gap-3">
        <span className="flex size-15 shrink-0 items-center justify-center rounded-xl bg-brand-100">
          <Image
            src="/icons/shop-owner-home/image.svg"
            alt=""
            width={20}
            height={20}
          />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
          <h3 className="truncate text-title font-bold text-ink-900">
            {listing.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full px-2 py-0.75 text-micro font-bold ${
                listing.kind === "free"
                  ? "bg-warn-100 text-warn-500"
                  : "bg-brand-100 text-brand-700"
              }`}
            >
              {listing.kindLabel}
            </span>
            {listing.priceLabel && (
              <span
                className={`text-body-sm ${
                  listing.kind === "free"
                    ? "font-semibold text-ink-600"
                    : "font-extrabold text-brand-700"
                }`}
              >
                {listing.priceLabel}
              </span>
            )}
            {listing.originalPriceLabel && (
              <span className="text-micro font-medium text-ink-400 line-through">
                {listing.originalPriceLabel}
              </span>
            )}
          </div>
        </div>

        <span className="shrink-0 rounded-full bg-ink-400 px-2 py-0.75 text-micro font-bold text-white">
          {listing.statusLabel}
        </span>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-ink-100 px-3 py-2.5">
        <div className="flex flex-col gap-0.5">
          <span className="text-micro font-medium text-ink-600">
            Pick-up window
          </span>
          <span className="text-caption font-semibold text-ink-900">
            {listing.pickupUntil}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-micro font-medium text-ink-400">
          <Image
            src="/icons/shop-owner-home/refresh.svg"
            alt=""
            width={11}
            height={11}
          />
          {listing.closedLabel}
        </span>
        <Link
          href={`/seller/post-food?repeat=${encodeURIComponent(listing.id)}`}
          className={`rounded-[10px] bg-brand-600 px-3 py-1.75 text-caption font-bold text-white hover:bg-brand-700 ${focusClasses}`}
        >
          {listing.actionLabel}
        </Link>
      </div>
    </article>
  );
}
