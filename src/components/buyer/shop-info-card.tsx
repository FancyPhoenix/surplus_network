"use client";

import { CheckCircle2, Leaf, MapPin, Navigation, Store } from "lucide-react";
import type { ShopProfile } from "@/types/buyer";

type ShopInfoCardProps = {
  shop: ShopProfile;
  onGetDirections?: (shop: ShopProfile) => void;
};

export function ShopInfoCard({ shop, onGetDirections }: ShopInfoCardProps) {
  const directionsHref = shop.directionsUrl;

  return (
    <aside className="rounded-[20px] border border-[#E2E9E5] bg-white p-[17px] shadow-[0px_2px_8px_rgba(13,51,31,0.04)]">
      <div className="flex items-center gap-3">
        <div className="flex size-[60px] shrink-0 items-center justify-center rounded-[18px] bg-[#E4F5EC] text-[#0B6B3D]">
          <Store className="size-7" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="truncate text-[24px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#13211A]">
              {shop.name}
            </h1>
            {shop.approved ? (
              <CheckCircle2 className="size-4 shrink-0 fill-[#0F8A4F] text-white" aria-label="Approved shop" />
            ) : null}
          </div>
          <p className="mt-1 text-[14px] font-medium text-[#5B6B63]">
            {shop.approved ? "Approved shop" : "Shop"} · {shop.category}
          </p>
        </div>
      </div>

      <div className="mt-[14px] inline-flex items-center gap-2 rounded-full bg-[#E4F5EC] px-3 py-2 text-[13px] font-bold text-[#0B6B3D]">
        <Leaf className="size-[15px]" aria-hidden="true" />
        <span>{shop.rescuedMealsCount} meals rescued from waste</span>
      </div>

      <div className="mt-[14px] rounded-[16px] border border-[#E2E9E5] bg-[#F8FAF9] p-3">
        <div className="flex gap-3">
          <MapPin className="mt-0.5 size-[18px] shrink-0 text-[#0B6B3D]" aria-hidden="true" />
          <div>
            <p className="text-[14px] font-medium leading-[1.5] text-[#13211A]">{shop.address}</p>
            <p className="mt-2 text-[13px] font-semibold text-[#0B6B3D]">{shop.distanceLabel} away</p>
          </div>
        </div>
      </div>

      {directionsHref ? (
        <a
          href={directionsHref}
          target="_blank"
          rel="noreferrer"
          className="mt-[14px] flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#0F8A4F] bg-white px-4 text-[15px] font-bold text-[#0B6B3D] transition-colors hover:bg-[#E4F5EC]"
        >
          <Navigation className="size-4" aria-hidden="true" />
          Get directions
        </a>
      ) : (
        <button
          type="button"
          onClick={() => onGetDirections?.(shop)}
          className="mt-[14px] flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#0F8A4F] bg-white px-4 text-[15px] font-bold text-[#0B6B3D] transition-colors hover:bg-[#E4F5EC]"
        >
          <Navigation className="size-4" aria-hidden="true" />
          Get directions
        </button>
      )}
    </aside>
  );
}
