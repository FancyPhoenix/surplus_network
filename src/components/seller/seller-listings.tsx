"use client";

import { useState } from "react";
import type {
  EndedListing,
  SellerListing,
} from "@/lib/seller/shop-owner-home";
import { EndedListingCard } from "./ended-listing-card";
import { ListingCard } from "./listing-card";

type Tab = "live" | "ended";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Live / ended tabs and the two-column desktop listing grid. */
export function SellerListings({
  listings,
  liveCount,
  endedCount,
  endedListings = [],
  initialTab = "live",
}: {
  listings: SellerListing[];
  liveCount: number;
  endedCount: number;
  endedListings?: EndedListing[];
  initialTab?: Tab;
}) {
  const [tab, setTab] = useState<Tab>(initialTab);

  const tabs: { value: Tab; label: string }[] = [
    { value: "live", label: `Live (${liveCount})` },
    { value: "ended", label: `Sold out / Ended (${endedCount})` },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div role="tablist" aria-label="Listing status" className="flex gap-5 border-b border-ink-200">
        {tabs.map(({ value, label }) => {
          const active = tab === value;
          return (
            <button
              key={value}
              id={`seller-listing-tab-${value}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`seller-listing-panel-${value}`}
              onClick={() => setTab(value)}
              className={`-mb-px border-b-3 px-0.5 pt-1 pb-2.5 text-body-sm ${
                active
                  ? "border-brand-600 font-extrabold text-brand-700"
                  : "border-transparent font-semibold text-ink-400 hover:text-ink-600"
              } ${focusClasses}`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {tab === "live" ? (
        <div
          id="seller-listing-panel-live"
          role="tabpanel"
          aria-labelledby="seller-listing-tab-live"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6"
        >
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : endedListings.length > 0 ? (
        <div
          id="seller-listing-panel-ended"
          role="tabpanel"
          aria-labelledby="seller-listing-tab-ended"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6"
        >
          {endedListings.map((listing) => (
            <EndedListingCard key={listing.id} listing={listing} />
          ))}
          {endedCount > endedListings.length && (
            <p className="text-center text-caption font-medium text-ink-600 lg:col-span-2">
              Showing the latest {endedListings.length} of {endedCount} posts.
            </p>
          )}
        </div>
      ) : (
        <div
          id="seller-listing-panel-ended"
          role="tabpanel"
          aria-labelledby="seller-listing-tab-ended"
          className="rounded-card border border-ink-200 bg-white p-8 text-center"
        >
          <p className="text-body-lg font-bold text-ink-900">
            No sold out or ended posts
          </p>
          <p className="mt-1 text-body-sm font-medium text-ink-600">
            Posts you mark as sold out will appear here.
          </p>
        </div>
      )}
    </section>
  );
}
