import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getHeaderInfo } from "@/lib/buyer/profile";
import { BuyerNavigation } from "./buyer-navigation";

export async function BuyerHeader() {
  const { initials, hasLocation, locationLabel } = await getHeaderInfo();
  const locationText = hasLocation
    ? `Near ${locationLabel || "your location"}`
    : "Set your location";

  return (
    <header className="border-b border-ink-200 bg-white">
      <div className="page-container flex flex-wrap items-center gap-x-3 gap-y-2 py-4 max-lg:justify-between">
        <Link
          href="/"
          aria-label="Surplus Network home"
          className="inline-flex items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700"
        >
          <Image src="/surplus-logo.svg" alt="" width={40} height={40} />
          <span className="hidden text-title tracking-tight lg:inline">
            surplus <span className="font-medium text-brand-700">network</span>
          </span>
        </Link>
        <Link
          href="/profile/location"
          className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-2 py-2 text-body-sm font-bold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 lg:px-3"
        >
          <MapPin aria-hidden="true" size={16} className="text-brand-600" />
          <span className="max-w-[180px] truncate">{locationText}</span>
        </Link>
        <BuyerNavigation initials={initials} />
      </div>
    </header>
  );
}
