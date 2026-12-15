import { ChevronDown, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { currentBuyer } from "@/lib/buyer/mock-data";
import { BuyerNavigation } from "./buyer-navigation";
import { HeaderSearch } from "./header-search";
import { SearchForm } from "./search-form";

const searchClasses = "min-w-0 max-w-105 flex-1 max-lg:hidden";

/**
 * Desktop: the white top nav (logo, location, search, links).
 * Mobile: each screen draws its own header, so only the bottom tab bar from BuyerNavigation shows.
 */
export function BuyerHeader() {
  return (
    <header className="lg:border-b lg:border-ink-200 lg:bg-white">
      <div className="page-container max-lg:contents lg:flex lg:items-center lg:justify-between lg:gap-6 lg:py-3.5">
        <div className="flex shrink-0 items-center gap-2.5 max-lg:hidden">
          <Link
            href="/"
            aria-label="Surplus Network home"
            className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700"
          >
            <Image src="/surplus-logo.svg" alt="" width={40} height={40} />
            <span className="text-title tracking-tight text-ink-900">
              surplus <span className="font-medium text-brand-600">network</span>
            </span>
          </Link>
          <Link
            href="/profile/location"
            aria-label={`Location: ${currentBuyer.locationName}. Change location`}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 py-2 pr-3 pl-2.5 text-body-sm font-bold text-brand-700 hover:bg-brand-50 hover:ring-1 hover:ring-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            <MapPin aria-hidden="true" className="size-4 text-brand-600" />
            {currentBuyer.locationName}
            <ChevronDown aria-hidden="true" className="size-3.5" />
          </Link>
        </div>

        <Suspense
          fallback={<SearchForm variant="nav" className={searchClasses} />}
        >
          <HeaderSearch className={searchClasses} />
        </Suspense>

        <BuyerNavigation />
      </div>
    </header>
  );
}
