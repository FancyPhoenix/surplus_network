import { ChevronLeft, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { RefreshLocation } from "@/components/buyer/location/refresh-location";
import { SettingsSidebar } from "@/components/buyer/profile/settings-sidebar";
import { getBuyerProfile } from "@/lib/buyer/profile";

export const metadata: Metadata = { title: "Location | Surplus Network" };

export const dynamic = "force-dynamic";

const cardClasses =
  "flex flex-col gap-3 rounded-card border border-ink-200 bg-white p-4";

export default async function LocationPage() {
  const { hasLocation, locationLabel } = await getBuyerProfile();

  return (
    <>
      {/* Mobile back button and title (Figma "Top bar"), below the shared header. */}
      <div className="flex items-center gap-3 pb-4.5 lg:hidden">
        <Link
          href="/"
          aria-label="Back"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-ink-900 hover:bg-ink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          <ChevronLeft aria-hidden="true" className="size-4.5" />
        </Link>
        <h1 className="text-title text-ink-900">Location</h1>
      </div>

      <div className="lg:flex lg:items-stretch lg:gap-6">
        <div className="hidden lg:flex">
          <SettingsSidebar active="location" />
        </div>

        {/* Desktop settings panel; on mobile the cards sit straight on the page. */}
        <div className="flex flex-col gap-3.5 lg:min-w-0 lg:flex-1 lg:gap-4 lg:rounded-[20px] lg:border lg:border-ink-200 lg:bg-white lg:px-9 lg:pt-8 lg:pb-9">
          <div className="hidden flex-col gap-1 pb-2 lg:flex">
            <h1 className="text-h2 text-ink-900">Location</h1>
            <p className="text-body font-medium text-ink-600">
              How the app finds food near you
            </p>
          </div>

          <section aria-label="Your location" className={cardClasses}>
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                <MapPin aria-hidden="true" className="size-5.5" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-button text-ink-900">
                  {hasLocation ? locationLabel || "Location saved" : "Location not set"}
                </p>
                <p className="text-body-sm font-medium text-ink-600">
                  {hasLocation
                    ? "Food is sorted by distance from this area."
                    : "Save your location to see the nearest food first."}
                </p>
              </div>
            </div>
            <RefreshLocation hasLocation={hasLocation} />
          </section>

          <section aria-labelledby="location-use" className={cardClasses}>
            <h2 id="location-use" className="text-body font-extrabold text-ink-900">
              How we use your location
            </h2>
            <ul className="list-inside list-disc text-body-sm leading-5.25 font-medium text-ink-600">
              <li>To sort food nearest first and show distances</li>
              <li>It is never shown to shops or other users</li>
              <li>We don’t keep a history of where you’ve been</li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
