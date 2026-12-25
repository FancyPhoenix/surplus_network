import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Navigation } from "lucide-react";
import { StoredPhoto } from "@/components/stored-photo";
import { categoryLabel } from "@/lib/buyer/food";
import { FoodCard } from "./food-card";
import type { DemoShopProfile } from "./shop-profile-data";

const iconBase = "/icons/shop-profile";

export function ShopProfile({ shop }: { shop: DemoShopProfile }) {
  return (
    <div className="w-full">
      {/* Cover: mobile keeps the in-cover back button; desktop uses the page-level back link. */}
      <div className="relative h-42.5 overflow-hidden bg-brand-600 max-lg:-mx-4 max-lg:-mt-8 lg:h-45 lg:w-full">
        <Link
          href="/shops"
          aria-label="Back to shops"
          className="absolute left-4 top-4 flex size-10 items-center justify-center rounded-full bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 lg:hidden"
        >
          <Image src={`${iconBase}/back.svg`} alt="" width={20} height={20} />
        </Link>
        <Image
          src={`${iconBase}/leaf-large.svg`}
          alt=""
          width={120}
          height={120}
          className="absolute right-16 top-10 opacity-90 lg:right-10 lg:top-[-20px] lg:size-50"
        />
      </div>

      <div className="w-full pb-10 pt-4 lg:pb-16 lg:pt-6">
        <Link
          href="/shops"
          className="mb-5 hidden items-center gap-1.5 text-caption font-bold text-ink-600 transition-colors hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 lg:flex"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to shops
        </Link>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-10">
          <section className="flex w-full flex-col gap-3.5 rounded-2xl border border-ink-200 bg-white p-4 shadow-card lg:w-100 lg:shrink-0 lg:self-stretch">
            <div className="flex items-center gap-3">
              <div className="relative flex size-15 shrink-0 items-center justify-center overflow-hidden rounded-card bg-brand-100">
                {shop.photoUrl ? (
                  <StoredPhoto src={shop.photoUrl} sizes="60px" />
                ) : (
                  <Image
                    src={`${iconBase}/store.svg`}
                    alt=""
                    width={28}
                    height={28}
                  />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="truncate text-[1.3125rem]/normal font-extrabold text-ink-900">
                    {shop.name}
                  </h1>
                  {shop.approved ? (
                    <Image
                      src={`${iconBase}/check-verified.svg`}
                      alt=""
                      width={16}
                      height={16}
                      className="shrink-0"
                    />
                  ) : null}
                </div>
                <p className="text-body-sm font-medium text-ink-600">
                  {shop.approved ? "Approved shop" : "Pending approval"} ·{" "}
                  {categoryLabel(shop.category) || shop.category}
                </p>
              </div>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-xl bg-brand-100 px-3 py-2 text-caption font-bold text-brand-700">
              <Image
                src={`${iconBase}/leaf-small.svg`}
                alt=""
                width={15}
                height={15}
              />
              {shop.mealsRescued} meals rescued from waste
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-ink-100 p-3">
              <Image
                src={`${iconBase}/pin.svg`}
                alt=""
                width={18}
                height={18}
                className="mt-0.5 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-body-sm font-semibold leading-5 text-ink-900">
                  {shop.address}
                </p>
                {shop.distance && (
                  <p className="text-caption font-medium text-ink-600">
                    {shop.distance} away
                  </p>
                )}
              </div>
            </div>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-btn border-[1.5px] border-brand-600 bg-white px-4 py-3 text-body-lg font-extrabold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
            >
              <Navigation aria-hidden="true" className="size-4" />
              Get directions
              <span className="sr-only"> to {shop.name}</span>
            </a>
          </section>

          <section className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="pt-1.5">
              <h2 className="text-title font-extrabold text-ink-900">
                Available now ({shop.listings.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2 xl:gap-6">
              {shop.listings.map((listing) => (
                <FoodCard key={listing.id} listing={listing} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
