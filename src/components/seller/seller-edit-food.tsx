import Image from "next/image";
import Link from "next/link";
import { SellerEditFoodForm } from "./seller-edit-food-form";
import { SellerNavigation } from "./shop-owner-navigation";
import type { SellerEditFood } from "@/lib/seller/edit-food";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Figma "Seller · Edit food": mobile top bar and desktop nav/card. */
export function SellerEditFood({ listing }: { listing: SellerEditFood }) {
  return (
    <div className="min-h-screen bg-ink-100">
      <header className="border-b border-ink-200 bg-white">
        <div className="page-container flex items-center gap-3 py-3.5 lg:hidden">
          <Link
            href="/seller/shop-owner-home"
            aria-label="Close and back to home"
            className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-ink-100 ${focusClasses}`}
          >
            <Image src="/icons/edit-food/x.svg" alt="" width={18} height={18} />
          </Link>
          <h1 className="text-title font-extrabold text-ink-900">Edit food</h1>
        </div>

        <div className="hidden lg:flex lg:items-center lg:justify-between lg:px-6 lg:py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-700">
              <Image
                src="/icons/shop-owner-home/store-desktop.svg"
                alt=""
                width={20}
                height={20}
              />
            </span>
            <span className="text-h3 font-extrabold text-ink-900">{listing.shopName}</span>
            <span className="flex items-center gap-1.5 rounded-full bg-brand-100 py-1 pr-2.5 pl-2">
              <Image src="/icons/shop-owner-home/check-desktop.svg" alt="" width={13} height={13} />
              <span className="text-body-sm font-bold text-brand-700">{listing.approvalLabel}</span>
            </span>
          </div>
          <SellerNavigation />
        </div>
      </header>

      <main className="page-container pt-4 pb-16 lg:pt-6">
        <div className="hidden flex-col gap-4 lg:flex">
          <Link
            href="/seller/shop-owner-home"
            className={`flex w-fit items-center gap-1.5 text-body-sm font-bold text-ink-600 hover:text-brand-700 ${focusClasses}`}
          >
            <Image src="/icons/edit-food/back.svg" alt="" width={16} height={16} />
            Back to home
          </Link>
          <h2 className="text-h1 font-extrabold text-ink-900">Edit food</h2>
        </div>

        <div className="mt-4 bg-white lg:mt-6 lg:rounded-dialog lg:border lg:border-ink-200 lg:p-8">
          <SellerEditFoodForm listing={listing} />
        </div>
      </main>
    </div>
  );
}
