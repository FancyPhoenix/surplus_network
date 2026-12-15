"use client";

import { CheckCircle2, Clock3, Flag, ImageIcon, MapPin, RefreshCw } from "lucide-react";
import type { FoodListing } from "@/types/buyer";
import { cn } from "@/lib/utils";

type FoodListingCardProps = {
  listing: FoodListing;
  className?: string;
  onReport?: (listingId: string) => void;
};

export function FoodListingCard({ listing, className, onReport }: FoodListingCardProps) {
  const isLowStock = listing.quantityLeft > 0 && listing.quantityLeft <= 3;

  return (
    <article
      className={cn(
        "flex gap-3 rounded-[18px] border border-[#E2E9E5] bg-white p-3 shadow-[0px_4px_7px_rgba(13,51,31,0.08)]",
        className,
      )}
    >
      <div className="relative flex h-[118px] w-[96px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-[#E4F5EC]">
        {listing.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.imageUrl}
            alt={listing.imageAlt ?? listing.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageIcon className="size-[26px] text-[#93A29A]" aria-hidden="true" />
        )}
        {listing.discountLabel ? (
          <span className="absolute left-1.5 top-1.5 rounded-lg bg-[#0F8A4F] px-[7px] py-[3px] text-[11px] font-extrabold text-white">
            {listing.discountLabel}
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1">
            <p className="truncate text-[12px] font-semibold text-[#5B6B63]">{listing.shopName}</p>
            <CheckCircle2 className="size-[13px] shrink-0 fill-[#0F8A4F] text-white" aria-label="Verified shop" />
          </div>
          <div className="flex shrink-0 items-center gap-[3px] text-[12px] font-bold text-[#0B6B3D]">
            <MapPin className="size-3" aria-hidden="true" />
            <span>{listing.distanceLabel}</span>
          </div>
        </div>

        <h3 className="line-clamp-2 text-[15px] font-bold leading-[1.3] text-[#13211A]">{listing.title}</h3>

        <div className="flex items-baseline gap-1.5">
          <p className="text-[16px] font-extrabold text-[#0B6B3D]">{listing.price}</p>
          {listing.originalPrice ? (
            <p className="text-[12px] font-medium text-[#93A29A] line-through">{listing.originalPrice}</p>
          ) : null}
        </div>

        <div className="mt-auto flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-2 py-[3px] text-[11px] font-bold",
              listing.quantityLeft === 0
                ? "bg-[#FDE9E7] text-[#E85D4A]"
                : isLowStock
                  ? "bg-[#FFF3DC] text-[#F29A0B]"
                  : "bg-[#E4F5EC] text-[#0B6B3D]",
            )}
          >
            {listing.quantityLeft} left
          </span>
          <div className="flex items-center gap-1 text-[11px] font-medium text-[#5B6B63]">
            <Clock3 className="size-3 text-[#93A29A]" aria-hidden="true" />
            <span>Pick up until {listing.pickupUntil}</span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#E2E9E5] pt-1.5">
          <div className="flex items-center gap-1 text-[11px] font-medium text-[#93A29A]">
            <RefreshCw className="size-[11px]" aria-hidden="true" />
            <span>{listing.updatedLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => onReport?.(listing.id)}
            className="inline-flex items-center gap-1 rounded-lg px-1.5 py-[3px] text-[11px] font-semibold text-[#D64545] hover:bg-[#FDE9E7]"
          >
            <Flag className="size-[11px]" aria-hidden="true" />
            Report
          </button>
        </div>
      </div>
    </article>
  );
}
