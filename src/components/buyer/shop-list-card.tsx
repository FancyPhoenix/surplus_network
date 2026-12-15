import Link from "next/link";
import { CheckCircle2, ChevronRight, Store } from "lucide-react";
import type { ShopListItem } from "@/types/buyer";
import { cn } from "@/lib/utils";

type ShopListCardProps = {
  shop: ShopListItem;
  href?: string;
  className?: string;
};

export function ShopListCard({ shop, href = "#", className }: ShopListCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 rounded-[16px] border border-[#E2E9E5] bg-white p-[14px] shadow-[0px_2px_6px_rgba(13,51,31,0.04)] transition-colors hover:border-[#CFE3D8] hover:bg-[#FBFDFC] sm:p-[15px]",
        className,
      )}
    >
      <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-[#E4F5EC] text-[#0B6B3D]">
        {shop.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shop.imageUrl} alt={shop.imageAlt ?? shop.name} className="h-full w-full object-cover" />
        ) : (
          <Store className="size-[26px]" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-[16px] font-extrabold text-[#13211A]">{shop.name}</p>
          {shop.approved ? (
            <CheckCircle2 className="size-[14px] shrink-0 fill-[#0F8A4F] text-white" aria-label="Approved shop" />
          ) : null}
        </div>
        <p className="mt-1 text-[13px] font-medium text-[#5B6B63]">
          {shop.category} · {shop.distanceLabel}
        </p>
        <div className="mt-2 inline-flex rounded-full bg-[#E4F5EC] px-[9px] py-[3px]">
          <span className="text-[12px] font-bold text-[#0B6B3D]">
            {shop.availableItemsCount} item{shop.availableItemsCount === 1 ? "" : "s"} available
          </span>
        </div>
      </div>

      <ChevronRight
        className="size-[18px] shrink-0 text-[#93A29A] transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}
