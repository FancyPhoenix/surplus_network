import { ChevronLeft, ImageIcon, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { ReportForm } from "@/components/buyer/report/report-form";
import { getCurrentBuyerId } from "@/lib/buyer/context";
import { findSoldOutFoodById, isFree, shopFor } from "@/lib/buyer/food";
import { hasVerifiedPickupForListing } from "@/lib/pickup";
import { formatKyat } from "@/lib/format";

export async function generateMetadata({
  params,
}: PageProps<"/food/[id]/report">): Promise<Metadata> {
  const listing = await findSoldOutFoodById((await params).id);
  return {
    title: `${listing ? `Report ${listing.name}` : "Food not found"} | Surplus Network`,
  };
}

/** Report a food post. Mobile: full screen. Desktop: centred card, like a dialog. */
export default async function ReportPage({
  params,
}: PageProps<"/food/[id]/report">) {
  // Includes sold-out and expired food: problems often show up only at the shop.
  const listing = await findSoldOutFoodById((await params).id);
  if (!listing) notFound();

  const shop = shopFor(listing);
  const buyerId = await getCurrentBuyerId();
  const canReport = buyerId
    ? await hasVerifiedPickupForListing(listing.id, buyerId)
    : false;

  return (
    <div className="mx-auto flex w-full max-w-140 flex-col gap-4 lg:gap-5">
      <Link
        href={`/food/${listing.id}`}
        className="flex items-center gap-1.5 self-start rounded-badge text-body-sm font-bold text-ink-600 hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Back to the post
      </Link>

      <div className="flex flex-col gap-5 lg:rounded-dialog lg:border lg:border-ink-200 lg:bg-white lg:p-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-h3 text-ink-900 lg:text-h2">Report this post</h1>
          <p className="text-body font-medium text-ink-600">
            Tell us what went wrong so we can keep food posts safe and correct.
          </p>
        </div>

        <section
          aria-label="Post you are reporting"
          className="flex items-center gap-3 rounded-card border border-ink-200 bg-white p-3 lg:bg-ink-100"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-100">
            <ImageIcon aria-hidden="true" className="size-5 text-brand-500" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="truncate text-body-lg font-bold text-ink-900">
              {listing.name}
            </p>
            <p className="flex min-w-0 items-center gap-1 text-caption font-semibold text-ink-600">
              <Store aria-hidden="true" className="size-3.25 shrink-0" />
              <span className="truncate">{shop.name}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 text-brand-700">
                {isFree(listing) ? "FREE" : formatKyat(listing.price!)}
              </span>
            </p>
          </div>
        </section>

        {canReport ? (
          <ReportForm foodId={listing.id} />
        ) : (
          <section
            role="status"
            className="flex flex-col gap-2.5 rounded-card border border-ink-200 bg-ink-100 p-4"
          >
            <p className="flex items-center gap-2 text-body font-extrabold text-ink-900">
              <ShieldCheck aria-hidden="true" className="size-4.5 shrink-0 text-brand-600" />
              Verify your pickup first
            </p>
            <p className="text-body-sm font-medium text-ink-600">
              Reports are for buyers who visited the shop. Generate a pickup code on
              the post, show it at the counter, and enter the shop’s code to confirm
              your visit before reporting a problem.
            </p>
            <Link
              href={`/food/${listing.id}#pickup`}
              className="self-start rounded-btn bg-brand-600 px-4 py-2.5 text-body-sm font-bold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
            >
              Go to pickup verification
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
