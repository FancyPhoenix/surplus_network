import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DisplayNameForm } from "@/components/buyer/profile/display-name-form";
import { SettingsSidebar } from "@/components/buyer/profile/settings-sidebar";
import { DISPLAY_NAME_MAX, getBuyerProfile } from "@/lib/buyer/profile";

export const metadata: Metadata = { title: "Display name | Surplus Network" };

export const dynamic = "force-dynamic";

/** Buyer · Display name at /profile/name. */
export default async function DisplayNamePage() {
  const buyer = await getBuyerProfile();

  return (
    <>
      {/* Mobile back button and title, below the shared header (as on /profile/location). */}
      <div className="flex items-center gap-3 pb-4.5 lg:hidden">
        <Link
          href="/profile"
          aria-label="Back"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-ink-900 hover:bg-ink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          <ChevronLeft aria-hidden="true" className="size-4.5" />
        </Link>
        <h1 className="text-title text-ink-900">Display name</h1>
      </div>

      <div className="lg:flex lg:items-stretch lg:gap-6">
        <div className="hidden lg:flex">
          <SettingsSidebar active="account" />
        </div>

        <div className="flex flex-col gap-4 rounded-card border border-ink-200 bg-white p-4 lg:min-w-0 lg:flex-1 lg:rounded-[20px] lg:px-9 lg:pt-8 lg:pb-9">
          <div className="hidden flex-col gap-1 pb-2 lg:flex">
            <h1 className="text-h2 text-ink-900">Display name</h1>
            <p className="text-body font-medium text-ink-600">How your name appears in the app</p>
          </div>
          <DisplayNameForm currentName={buyer.name} maxLength={DISPLAY_NAME_MAX} />
        </div>
      </div>
    </>
  );
}
