import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { SellerEditShopDetailsForm } from "./seller-edit-shop-details-form";
import { SellerProfileDesktopShell } from "./seller-profile-shell";
import type { ShopDetailsForEdit } from "@/lib/seller/form-shared";
import type { SellerProfile } from "@/lib/seller/profile";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Figma "Seller · Edit shop details" (mobile page + desktop settings panel). */
export function SellerEditShopDetailsScreen({
  profile,
  details,
}: {
  profile: SellerProfile;
  details: ShopDetailsForEdit;
}) {
  return (
    <>
      <div className="min-h-screen bg-ink-100 lg:hidden">
        <header className="border-b border-ink-200 bg-white px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/seller/profile"
              aria-label="Back"
              className={`flex size-9 items-center justify-center rounded-full bg-ink-100 text-ink-900 hover:bg-ink-200 ${focusClasses}`}
            >
              <ChevronLeft aria-hidden="true" className="size-4.5" />
            </Link>
            <h1 className="text-title font-extrabold text-ink-900">Edit shop details</h1>
          </div>
        </header>
        <main className="px-4 py-4">
          <SellerEditShopDetailsForm initial={details} />
        </main>
      </div>

      <SellerProfileDesktopShell
        shopName={profile.shopName}
        approvalLabel={profile.approvalLabel.replace(" shop", "")}
        shopPreviewHref={profile.shopPreviewHref}
        active="edit"
        title="Edit shop details"
        subtitle="Name or photo changes are checked by our team"
      >
        <SellerEditShopDetailsForm initial={details} />
      </SellerProfileDesktopShell>
    </>
  );
}
