import { CircleAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ShopOwnerHome } from "@/lib/seller/shop-owner-home";
import { ListingCard } from "./listing-card";
import { PickupRequests } from "./pickup-requests";
import { SellerListings } from "./seller-listings";
import { SellerNavigation } from "./shop-owner-navigation";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

function ApprovedBadge({ label }: { label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1.25 rounded-full bg-white px-2 py-1.5 lg:gap-1.5 lg:bg-brand-100 lg:px-2.5 lg:py-1">
      <Image
        src="/icons/shop-owner-home/check-mobile.svg"
        alt=""
        width={14}
        height={14}
        className="max-lg:block lg:hidden"
      />
      <Image
        src="/icons/shop-owner-home/check-desktop.svg"
        alt=""
        width={13}
        height={13}
        className="hidden lg:block"
      />
      <span className="text-micro font-bold text-brand-700 lg:text-body-sm">
        {label}
      </span>
    </span>
  );
}

function StatPanel({ stats }: { stats: ShopOwnerHome["stats"] }) {
  const items = [
    { label: "Live posts", value: stats.livePosts },
    { label: "Items left", value: stats.itemsLeft },
    { label: "Rescued today", value: stats.rescuedToday },
  ];

  return (
    <section
      aria-label="Shop summary"
      className="grid grid-cols-3 gap-0 rounded-card bg-white px-2 py-3 lg:flex lg:gap-5 lg:bg-transparent lg:p-0"
    >
      {items.map(({ label, value }, index) => (
        <div
          key={label}
          className={`flex flex-col items-center justify-center gap-0.5 px-1 text-center lg:flex-1 lg:items-start lg:rounded-card lg:border lg:border-ink-200 lg:bg-white lg:px-5 lg:py-5 lg:text-left ${
            index > 0 ? "max-lg:border-l max-lg:border-ink-200" : ""
          }`}
        >
          <span
            className={`text-h3 font-extrabold text-ink-900 lg:text-display ${label === "Rescued today" ? "lg:text-brand-600" : ""}`}
          >
            {value}
          </span>
          <span className="text-micro font-semibold text-ink-600 lg:text-body-sm">
            {label}
          </span>
        </div>
      ))}
    </section>
  );
}

function ImpactLine({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-1.5 text-caption font-semibold text-white lg:gap-2 lg:text-body-lg lg:font-medium lg:text-ink-600">
      <Image
        src="/icons/shop-owner-home/leaf.svg"
        alt=""
        width={14}
        height={14}
        className="shrink-0 lg:size-5"
      />
      <span>{text}</span>
    </p>
  );
}

function PostFoodCta({ cta }: { cta: ShopOwnerHome["postCta"] }) {
  const content = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white">
        <Image
          src="/icons/shop-owner-home/plus-cta.svg"
          alt=""
          width={22}
          height={22}
        />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-title font-extrabold text-white">{cta.title}</span>
        <span className="text-caption font-medium text-white/85">
          {cta.detail}
        </span>
      </span>
    </>
  );

  if (cta.disabled) {
    return (
      <div
        aria-disabled="true"
        className="flex items-center gap-3 rounded-card bg-brand-600 px-4 py-4 opacity-40"
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      href="/seller/post-food"
      className={`flex items-center gap-3 rounded-card bg-brand-600 px-4 py-4 shadow-cta transition-colors hover:bg-brand-700 ${focusClasses}`}
    >
      {content}
    </Link>
  );
}

/** Figma "Set your shop location" card; shown until the shop has a location. */
function LocationTodoCard({ todo }: { todo: NonNullable<ShopOwnerHome["locationTodo"]> }) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-ink-200 bg-white p-4">
      <div className="flex items-start gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-warn-100">
          <Image
            src="/icons/shop-owner-home/pin.svg"
            alt=""
            width={18}
            height={18}
          />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-title font-extrabold text-ink-900">
            {todo.title}
          </h2>
          <p className="text-micro font-bold text-warn-700">
            {todo.todo}
          </p>
        </div>
      </div>
      <p className="text-caption font-medium text-ink-600">
        {todo.detail}
      </p>
      <Link
        href={todo.href}
        className={`flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 p-3 text-body-sm font-bold text-white hover:bg-brand-700 ${focusClasses}`}
      >
        <Image
          src="/icons/shop-owner-home/locate.svg"
          alt=""
          width={16}
          height={16}
        />
        {todo.button}
      </Link>
    </section>
  );
}

function PendingBody({ data }: { data: ShopOwnerHome }) {
  const pending = data.pending;
  const rejected = pending?.tone === "danger";

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {pending && (
        <section
          role={rejected ? "alert" : undefined}
          className={`flex flex-col gap-1.5 rounded-card border p-4 ${rejected ? "border-danger-500 bg-danger-100" : "border-warn-500 bg-warn-100"}`}
        >
          <div className="flex items-center gap-2">
            {rejected ? (
              <CircleAlert aria-hidden="true" className="size-5.5 shrink-0 text-danger-600" strokeWidth={2.4} />
            ) : (
              <Image
                src="/icons/shop-owner-home/clock.svg"
                alt=""
                width={22}
                height={22}
                className="shrink-0"
              />
            )}
            <h2 className="text-title font-extrabold text-ink-900">
              {pending.bannerTitle}
            </h2>
          </div>
          <p className="text-body-sm font-medium text-ink-600">
            {pending.bannerDetail}
          </p>
          {pending.bannerAction && (
            <Link
              href={pending.bannerAction.href}
              className={`mt-1.5 flex items-center justify-center rounded-xl bg-danger-600 p-3 text-body-sm font-bold text-white hover:opacity-90 ${focusClasses}`}
            >
              {pending.bannerAction.label}
            </Link>
          )}
        </section>
      )}

      {data.locationTodo && <LocationTodoCard todo={data.locationTodo} />}

      <PostFoodCta cta={data.postCta} />

      <div className="flex flex-col items-center gap-1.5 py-6 text-center">
        <p className="text-title font-bold text-ink-900">
          {pending?.emptyTitle ?? "No food posted yet"}
        </p>
        <p className="text-body-sm font-medium text-ink-400">
          {pending?.emptyDetail ?? "Your live listings will show here."}
        </p>
      </div>
    </div>
  );
}

/** The signed-in shop owner's home screen. */
export function ShopOwnerHomeScreen({
  data,
  initialListingTab = "live",
}: {
  data: ShopOwnerHome;
  initialListingTab?: "live" | "ended";
}) {
  const approved = data.approvalStatus === "approved";

  return (
    <div className="min-h-screen bg-ink-100 pb-28 lg:pb-12">
      <header className="relative z-10 lg:border-b lg:border-ink-200 lg:bg-white">
        <div className="rounded-b-[28px] bg-brand-700 lg:rounded-none lg:bg-transparent">
          <div className="mx-auto flex max-w-content flex-col gap-4 px-4 pt-4 pb-5 lg:flex-row lg:items-center lg:justify-between lg:px-6 lg:py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white lg:size-10 lg:rounded-xl">
                <Image
                  src="/icons/shop-owner-home/store-mobile.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="max-lg:block lg:hidden"
                />
                <Image
                  src="/icons/shop-owner-home/store-desktop.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="hidden lg:block"
                />
              </span>
              <span className="text-[1.1875rem] font-extrabold text-white lg:text-h3 lg:text-ink-900">
                {data.shopName}
              </span>
              {approved && <ApprovedBadge label={data.approvalLabel} />}
            </div>

            <SellerNavigation />

            <div className="flex flex-col gap-3 lg:hidden">
              <StatPanel stats={data.stats} />
              <ImpactLine text={data.impactLine} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-content flex-col gap-6 px-4 pt-5 lg:gap-8 lg:px-6 lg:pt-8">
        {approved ? (
          <>
            <div className="hidden flex-col gap-1 lg:flex">
              <h1 className="text-h1 font-extrabold text-ink-900">
                {data.greeting}
              </h1>
              <ImpactLine text={data.impactLine} />
            </div>

            {data.locationTodo && <LocationTodoCard todo={data.locationTodo} />}

            <section className="hidden flex-col gap-5 lg:flex lg:flex-row lg:items-stretch">
              <StatPanel stats={data.stats} />
              <PostFoodCta cta={data.postCta} />
            </section>

            <div className="lg:hidden">
              <PostFoodCta cta={data.postCta} />
            </div>

            {data.pickupRequests && (
              <PickupRequests requests={data.pickupRequests} />
            )}

            {data.needsAttention && data.attentionListing && (
              <section className="flex flex-col gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-h3 font-extrabold text-ink-900">
                    {data.needsAttention.title}
                  </h2>
                  <p className="text-body-sm font-medium text-ink-600">
                    {data.needsAttention.subtitle}
                  </p>
                </div>
                <ListingCard listing={data.attentionListing} />
              </section>
            )}

            <SellerListings
              listings={data.liveListings}
              liveCount={data.stats.livePosts}
              endedCount={data.endedCount}
              endedListings={data.endedListings}
              initialTab={initialListingTab}
            />
          </>
        ) : (
          <PendingBody data={data} />
        )}
      </main>
    </div>
  );
}
