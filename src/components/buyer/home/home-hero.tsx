import { ChevronDown, Leaf, MapPin } from "lucide-react";
import Link from "next/link";
import { currentBuyer } from "@/lib/buyer/mock-data";
import { SearchForm } from "../search-form";

type HomeHeroProps = {
  query: string;
  keepParams: Record<string, string>;
};

/**
 * Green header of the home screen.
 * Mobile: location, avatar, search and impact chip (Figma "Header").
 * Desktop: headline and impact chip (Figma "Hero"); location and search live in the top nav.
 */
export function HomeHero({ query, keepParams }: HomeHeroProps) {
  return (
    <section className="bg-brand-600 text-white max-lg:rounded-b-[28px]">
      <div className="page-container flex flex-col gap-4 pt-4 pb-5 lg:gap-3.5 lg:py-10">
        <h1 className="sr-only lg:not-sr-only lg:text-[34px] lg:leading-[normal] lg:font-extrabold">
          Good food, saved from waste. Grab it before it’s gone.
        </h1>

        <div className="flex items-center justify-between gap-3 lg:hidden">
          <Link
            href="/profile/location"
            className="flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-500">
              <MapPin aria-hidden="true" className="size-5" />
            </span>
            <span className="flex min-w-0 flex-col gap-px">
              <span className="text-micro font-medium opacity-80">
                Picking up near
              </span>
              <span className="flex items-center gap-1 text-button">
                <span className="truncate">{currentBuyer.locationName}</span>
                <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
              </span>
            </span>
          </Link>
          <Link
            href="/profile"
            aria-label="Profile"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-body font-extrabold text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {currentBuyer.initials}
          </Link>
        </div>

        <SearchForm
          variant="hero"
          query={query}
          keepParams={keepParams}
          className="lg:hidden"
        />

        <p className="flex items-center gap-2 rounded-xl bg-brand-700 px-3 py-2.25 text-caption font-semibold lg:self-start lg:px-3.5 lg:text-body-sm">
          <Leaf aria-hidden="true" className="size-4 shrink-0 text-brand-100" />
          You rescued {currentBuyer.mealsRescuedThisMonth} meals this month —
          thank you!
        </p>
      </div>
    </section>
  );
}
