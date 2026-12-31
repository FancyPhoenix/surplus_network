import {
  CalendarDays,
  CircleCheck,
  Clock,
  Flag,
  ImageIcon,
  MapPin,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { StoredPhoto } from "@/components/stored-photo";
import { isFree, isSoldOut, shopFor } from "@/lib/buyer/food";
import type { FoodListing } from "@/lib/buyer/food";
import { discountPercent, formatDistance, formatKyat } from "@/lib/format";

/** Quantity pill: amber while stock lasts, red for the last one, grey when gone. */
function QuantityPill({ quantityLeft }: { quantityLeft: number }) {
  const [label, colors] =
    quantityLeft === 0
      ? ["Sold out", "bg-ink-200 text-ink-600"]
      : quantityLeft === 1
        ? ["Last one!", "bg-danger-100 text-danger-600"]
        : [`${quantityLeft} left`, "bg-warn-100 text-warn-700"];

  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.75 text-micro font-bold ${colors}`}
    >
      {label}
    </span>
  );
}

/** Figma component "FoodCard": buyer feed item. */
export function FoodCard({ listing }: { listing: FoodListing }) {
  const free = isFree(listing);
  const soldOut = isSoldOut(listing);
  const { price, originalPrice } = listing;

  const badge =
    price !== null && originalPrice !== null
      ? `-${discountPercent(price, originalPrice)}%`
      : "FREE";

  return (
    <article
      className={`relative isolate flex h-full gap-3 rounded-card border border-ink-200 bg-white p-3 shadow-card hover:border-brand-500 has-[h3_a:focus-visible]:outline-2 has-[h3_a:focus-visible]:outline-offset-2 has-[h3_a:focus-visible]:outline-brand-700 ${soldOut ? "opacity-50" : ""}`}
    >
      <div className="relative flex h-29.5 w-24 shrink-0 items-center justify-center overflow-hidden rounded-btn bg-brand-100">
        {listing.photoUrl ? (
          <StoredPhoto src={listing.photoUrl} sizes="96px" />
        ) : (
          <ImageIcon aria-hidden="true" className="size-6.5 text-brand-500" />
        )}
        <span
          className={`absolute top-1.5 left-1.5 rounded-badge px-1.75 py-0.75 text-micro font-extrabold text-white ${soldOut ? "bg-ink-400" : "bg-brand-600"}`}
        >
          {badge}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="flex min-w-0 items-center gap-1 text-caption font-semibold text-ink-600">
            <span className="truncate">{shopFor(listing).name}</span>
            <CircleCheck
              role="img"
              aria-label="Verified shop"
              className="size-3.25 shrink-0 text-brand-600"
            />
          </p>
          {listing.distanceMeters !== null && (
            <p className="flex shrink-0 items-center gap-0.75 text-caption font-bold text-brand-700">
              <MapPin aria-hidden="true" className="size-3" />
              {formatDistance(listing.distanceMeters)}
              <span className="sr-only"> away</span>
            </p>
          )}
        </div>

        <h3 className="text-body-lg font-bold text-ink-900">
          {/* The link covers the whole card (after: overlay); the Report button sits above it. */}
          <Link
            href={`/food/${listing.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-card"
          >
            {listing.name}
          </Link>
        </h3>

        {free ? (
          <p className="flex flex-wrap items-baseline gap-x-1.5 text-brand-700">
            <span
              className={`text-button ${soldOut ? "text-ink-400" : "text-brand-700"}`}
            >
              FREE
            </span>
            <span className="text-micro font-semibold">
              ✓ Shop confirmed safe to eat
            </span>
          </p>
        ) : (
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-button text-brand-700">
              {formatKyat(price!)}
            </span>
            <s className="text-caption font-medium text-ink-400">
              <span className="sr-only">Was </span>
              {formatKyat(originalPrice!)}
            </s>
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <QuantityPill quantityLeft={listing.quantityLeft} />
          <p className="flex items-center gap-1 text-caption font-medium text-ink-600">
            <Clock aria-hidden="true" className="size-3.25 shrink-0" />
            {soldOut ? "Was until" : "Pick up until"} {listing.pickupUntil}
          </p>
        </div>

        {listing.expirationDate && (
          <p className="flex items-center gap-1 text-caption font-medium text-ink-600">
            <CalendarDays aria-hidden="true" className="size-3.25 shrink-0" />
            Expires {listing.expirationDate}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-ink-200 pt-1.5">
          <p className="flex min-w-0 items-center gap-1 text-micro font-medium text-ink-600">
            <RefreshCw aria-hidden="true" className="size-2.75 shrink-0" />
            <span className="truncate">
              {listing.soldOutAt
                ? `Sold out at ${listing.soldOutAt}`
                : listing.updatedLabel}
            </span>
          </p>
          {/* z-10 lifts it above the card link; `isolate` on the card keeps it from covering the tab bar. */}
          <Link
            href={`/food/${listing.id}/report`}
            className="relative z-10 flex shrink-0 items-center gap-1 rounded-badge px-1.5 py-0.75 text-micro font-semibold text-danger-600 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-danger-600"
          >
            <Flag aria-hidden="true" className="size-2.75 text-danger-500" />
            Report
            <span className="sr-only"> {listing.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
