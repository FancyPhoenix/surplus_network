import {
  Box,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  Flag,
  ImageIcon,
  MapPin,
  Navigation,
  RefreshCw,
  Store,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import { StoredPhoto } from "@/components/stored-photo";
import { categoryLabel, isFree, shopFor } from "@/lib/buyer/food";
import type { FoodListing } from "@/lib/buyer/food";
import { allergenNote } from "@/lib/seller/form-shared";
import { discountPercent, formatDistance, formatKyat } from "@/lib/format";
import { TimeLeft } from "../time-left";

const cardClasses =
  "flex flex-col rounded-card border border-ink-200 bg-white p-4";
const tileClasses =
  "flex size-9 shrink-0 items-center justify-center rounded-[10px]";
const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Big photo area. Mobile: full-width tile with a back button. Desktop: tile in the left column. */
export function FoodPhoto({
  listing,
  soldOut,
}: {
  listing: FoodListing;
  soldOut: boolean;
}) {
  const { price, originalPrice } = listing;
  const badge =
    price !== null && originalPrice !== null
      ? `-${discountPercent(price, originalPrice)}%`
      : "FREE";

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden max-lg:-mx-4 max-lg:-mt-8 lg:h-110 lg:w-[min(560px,46%)] lg:shrink-0 lg:rounded-dialog ${
        soldOut ? "h-62.5 bg-ink-200" : "h-65 bg-brand-100"
      }`}
    >
      {listing.photoUrl ? (
        <StoredPhoto
          src={listing.photoUrl}
          alt={`Photo of ${listing.name}`}
          sizes="(min-width: 1024px) 560px, 100vw"
          className={soldOut ? "grayscale" : ""}
        />
      ) : (
        <ImageIcon
          aria-hidden="true"
          className={soldOut ? "size-11 text-ink-400 lg:size-16" : "size-12 text-brand-500 lg:size-16"}
        />
      )}

      <Link
        href="/"
        aria-label="Back to nearby food"
        className={`absolute top-4 left-4 flex size-10 items-center justify-center rounded-full bg-white text-ink-900 lg:hidden ${focusClasses}`}
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
      </Link>

      {soldOut ? (
        <p className="absolute top-[calc(50%+35px)] left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-body font-extrabold whitespace-nowrap text-white lg:top-[calc(50%+83px)]">
          <CircleX aria-hidden="true" className="size-4" />
          {listing.ended ? "TIME ENDED" : "SOLD OUT"}
        </p>
      ) : (
        <p className="absolute bottom-5 left-4 rounded-[10px] bg-brand-600 px-3 py-1.5 text-body font-extrabold text-white lg:top-5 lg:bottom-auto lg:left-5 lg:px-3.5 lg:py-1.75 lg:text-button">
          {badge}
        </p>
      )}
    </div>
  );
}

/** Desktop-only "Back to nearby food" link above the columns. */
export function DesktopBackLink() {
  return (
    <Link
      href="/"
      className={`hidden items-center gap-1.5 self-start rounded-badge text-body-sm font-bold text-ink-600 hover:text-ink-900 lg:flex ${focusClasses}`}
    >
      <ChevronLeft aria-hidden="true" className="size-4" />
      Back to nearby food
    </Link>
  );
}

function ShopLine({ listing, muted }: { listing: FoodListing; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="flex min-w-0 items-center gap-1.25 text-body-sm font-semibold text-ink-600">
        <Store aria-hidden="true" className="size-3.75 shrink-0" />
        <span className="truncate">{shopFor(listing).name}</span>
        <CircleCheck
          role="img"
          aria-label="Verified shop"
          className="size-3.25 shrink-0 text-brand-600"
        />
      </p>
      {listing.distanceMeters !== null && (
        <p
          className={`flex shrink-0 items-center gap-0.75 text-caption font-bold ${muted ? "text-ink-400" : "text-brand-700"}`}
        >
          <MapPin aria-hidden="true" className="size-3" />
          {formatDistance(listing.distanceMeters)}
          <span className="sr-only"> away</span>
        </p>
      )}
    </div>
  );
}

/** Figma "Food info": shop, name, price, savings and the allergen note. */
export function FoodInfoCard({ listing }: { listing: FoodListing }) {
  const { price, originalPrice, allergens } = listing;

  return (
    <section className={`${cardClasses} gap-3`}>
      <ShopLine listing={listing} />
      <h1 className="text-[1.375rem] leading-7 font-extrabold text-ink-900">
        {listing.name}
      </h1>

      {price !== null && originalPrice !== null ? (
        <>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-h2 text-brand-700">{formatKyat(price)}</span>
            <s className="text-body font-medium text-ink-400">
              <span className="sr-only">Was </span>
              {formatKyat(originalPrice)}
            </s>
          </p>
          <p className="self-start rounded-full bg-brand-100 px-2 py-0.75 text-micro font-bold text-brand-700">
            You save {formatKyat(originalPrice - price)}
          </p>
        </>
      ) : (
        <p className="flex flex-wrap items-baseline gap-x-2 text-brand-700">
          <span className="text-h2">FREE</span>
          <span className="text-micro font-semibold">
            ✓ Shop confirmed safe to eat
          </span>
        </p>
      )}

      <div className="flex flex-col gap-0.5 rounded-xl bg-warn-100 px-3 py-2.5">
        <p className="text-body-sm font-extrabold text-ink-900">
          {allergenNote(allergens)}
        </p>
        <p className="text-micro font-medium text-ink-600">
          Written by the shop. If you have a serious allergy, ask at the
          counter before eating.
        </p>
      </div>
    </section>
  );
}

function quantityStyle(quantityLeft: number) {
  if (quantityLeft === 1)
    return {
      tile: "bg-danger-100 text-danger-500",
      pill: { label: "Last one!", colors: "bg-danger-100 text-danger-600" },
    };
  if (quantityLeft <= 3)
    return {
      tile: "bg-warn-100 text-warn-500",
      pill: { label: "Low stock", colors: "bg-warn-100 text-warn-700" },
    };
  return { tile: "bg-brand-100 text-brand-600", pill: null };
}

/** Figma "Live status": quantity left and pick-up deadline. */
export function LiveStatusCard({ listing }: { listing: FoodListing }) {
  const { tile, pill } = quantityStyle(listing.quantityLeft);

  return (
    <section aria-label="Availability" className={`${cardClasses} gap-3`}>
      <div className="flex items-center gap-3">
        <span className={`${tileClasses} ${tile}`}>
          <Box aria-hidden="true" className="size-4.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-body font-bold text-ink-900">
            {listing.quantityLeft} left
          </p>
          <p className="text-caption font-medium text-ink-600">
            Quantity updates live
          </p>
        </div>
        {pill && (
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-caption font-bold ${pill.colors}`}
          >
            {pill.label}
          </span>
        )}
      </div>

      <hr className="border-ink-200" />

      <div className="flex items-center gap-3">
        <span className={`${tileClasses} bg-brand-100 text-brand-600`}>
          <Clock aria-hidden="true" className="size-4.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-body font-bold text-ink-900">
            Pick up by {listing.pickupUntil}
          </p>
          <p className="text-caption font-medium text-ink-600">{listing.pickupDay}</p>
        </div>
        <TimeLeft until={listing.pickupUntilIso} />
      </div>

      {listing.expirationDate && (
        <>
          <hr className="border-ink-200" />
          <div className="flex items-center gap-3">
            <span className={`${tileClasses} bg-warn-100 text-warn-700`}>
              <CalendarDays aria-hidden="true" className="size-4.5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-body font-bold text-ink-900">
                Expires {listing.expirationDate}
              </p>
              <p className="text-caption font-medium text-ink-600">
                Best-before date given by the shop
              </p>
            </div>
          </div>
        </>
      )}

      <p className="flex items-center gap-1.5 text-micro font-medium text-ink-600">
        <span aria-hidden="true" className="size-1.75 rounded-full bg-brand-500" />
        <span className="font-bold text-brand-700">Live</span>
        <span aria-hidden="true">·</span>
        {listing.updatedLabel}
      </p>
    </section>
  );
}

/** Figma "Shop & address". */
export function ShopCard({ listing }: { listing: FoodListing }) {
  const shop = shopFor(listing);

  return (
    <section aria-label="Shop" className={`${cardClasses} gap-3`}>
      <div className="flex items-center gap-3">
        <span className={`${tileClasses} bg-brand-100 text-brand-600`}>
          <Store aria-hidden="true" className="size-4.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="flex items-center gap-1.25 text-body-lg font-extrabold text-ink-900">
            <span className="truncate">{shop.name}</span>
            <CircleCheck
              role="img"
              aria-label="Verified shop"
              className="size-3.5 shrink-0 text-brand-600"
            />
          </p>
          <p className="text-caption font-medium text-ink-600">
            Approved shop · {categoryLabel(shop.category)}
          </p>
        </div>
        {/* Goes to the shop list until the shop profile screen is built. */}
        <Link
          href="/shops"
          className={`flex shrink-0 items-center gap-0.5 rounded-badge text-body-sm font-bold text-brand-700 hover:underline ${focusClasses}`}
        >
          View shop
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl bg-ink-100 p-3">
        <MapPin aria-hidden="true" className="size-4.5 shrink-0 text-brand-600" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.75">
          <p className="text-body-sm font-semibold text-ink-900">
            {shop.address}
          </p>
          {listing.distanceMeters !== null && (
            <p className="text-caption font-medium text-ink-600">
              {formatDistance(listing.distanceMeters)} away
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Figma "Pay at shop note". */
export function PayNote({ listing }: { listing: FoodListing }) {
  const free = isFree(listing);

  return (
    <section className="flex items-center gap-3 rounded-card bg-brand-100 px-4 py-3.5">
      <span className={`${tileClasses} bg-white text-brand-600`}>
        <CreditCard aria-hidden="true" className="size-4.5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-body font-bold text-brand-700">
          {free ? "Free to collect" : "Pay at the shop"}
        </p>
        <p className="text-caption font-medium text-ink-600">
          {free
            ? "No payment needed. Walk in and show this page at the counter."
            : `No online payment. Walk in, show this page and pay ${formatKyat(listing.price!)} at the counter.`}
        </p>
      </div>
    </section>
  );
}

/**
 * Figma "Bottom action bar", placed inline in the column.
 * It is not fixed to the bottom on mobile because the shared tab bar stays visible there.
 */
export function DirectionsBar({ listing }: { listing: FoodListing }) {
  const destination = encodeURIComponent(shopFor(listing).address);

  return (
    <div className="flex flex-col gap-2.5">
      {listing.quantityLeft <= 2 && (
        <p className="flex items-center justify-center gap-1.5 text-caption font-semibold text-warn-700">
          <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0 text-warn-500" />
          Only {listing.quantityLeft} left — it may sell out before you arrive
        </p>
      )}
      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12.5 items-center justify-center gap-2 rounded-btn bg-brand-600 px-4 text-button text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
      >
        <Navigation aria-hidden="true" className="size-4.5" />
        Get directions
        <span className="sr-only"> (opens Google Maps)</span>
      </a>
    </div>
  );
}

/** "Report this post" link to the report screen. */
export function ReportLink({
  foodId,
  label,
  className = "",
}: {
  foodId: string;
  label: string;
  className?: string;
}) {
  return (
    <Link
      href={`/food/${foodId}/report`}
      className={`flex items-center gap-1.25 self-start rounded-badge pt-0.5 text-caption font-semibold text-danger-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger-600 ${className}`}
    >
      <Flag aria-hidden="true" className="size-3.25 text-danger-500" />
      {label}
    </Link>
  );
}

/** Figma "Just sold out banner". */
export function SoldOutBanner({ listing }: { listing: FoodListing }) {
  return (
    <section
      aria-label={listing.ended ? "Pick-up time ended" : "Sold out"}
      className="flex flex-col gap-1.5 rounded-card border border-danger-500 bg-danger-100 px-4 py-3.5"
    >
      <p className="flex items-center gap-2 text-button text-danger-600">
        <CircleX aria-hidden="true" className="size-5 shrink-0 text-danger-500" />
        {listing.ended ? "No longer available" : "This just sold out"}
      </p>
      <p className="text-body-sm font-medium text-ink-600">
        {listing.ended
          ? "Pick-up for this food has ended."
          : listing.soldOutAt
            ? `The last one was collected at ${listing.soldOutAt}.`
            : "The last one has been collected."}{" "}
        Sorry you missed it — there’s more good food close by.
      </p>
      <p className="flex items-center gap-1 text-micro font-medium text-ink-600">
        <RefreshCw aria-hidden="true" className="size-2.75" />
        {listing.updatedLabel}
      </p>
    </section>
  );
}

/** Figma "Food info (muted)": the sold-out item, greyed out. */
export function MutedFoodInfoCard({ listing }: { listing: FoodListing }) {
  const { price, originalPrice } = listing;

  return (
    <section className={`${cardClasses} gap-2.5`}>
      <ShopLine listing={listing} muted />
      <h1 className="text-h3 text-ink-400">{listing.name}</h1>
      <p className="flex flex-wrap items-baseline gap-x-2 text-ink-400">
        {price !== null && originalPrice !== null ? (
          <>
            <span className="text-title">{formatKyat(price)}</span>
            <s className="text-body-sm font-medium">
              <span className="sr-only">Was </span>
              {formatKyat(originalPrice)}
            </s>
          </>
        ) : (
          <span className="text-title">FREE</span>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="rounded-full bg-ink-100 px-2 py-0.75 text-micro font-bold text-ink-400">
          {listing.ended ? "Ended" : "0 left"}
        </span>
        <p className="flex items-center gap-1 text-caption font-medium text-ink-400">
          <Clock aria-hidden="true" className="size-3.25 shrink-0" />
          Was available until {listing.pickupUntil}
        </p>
        {listing.expirationDate && (
          <p className="flex items-center gap-1 text-caption font-medium text-ink-400">
            <CalendarDays aria-hidden="true" className="size-3.25 shrink-0" />
            Expires {listing.expirationDate}
          </p>
        )}
      </div>
    </section>
  );
}

/** Secondary outline-green "View shop" button under the sold-out card. */
export function ViewShopButton() {
  return (
    <Link
      href="/shops"
      className={`self-start rounded-btn border-[1.5px] border-brand-600 bg-white px-4 py-3.5 text-body font-bold text-brand-700 hover:bg-brand-50 ${focusClasses}`}
    >
      View shop
    </Link>
  );
}
