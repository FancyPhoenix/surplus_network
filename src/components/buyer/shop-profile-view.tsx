import Link from "next/link";
import { ArrowLeft, Leaf } from "lucide-react";
import type { FoodListing, ShopProfile } from "@/types/buyer";
import { BuyerTopNav } from "@/components/buyer/buyer-top-nav";
import { FoodListingCard } from "@/components/buyer/food-listing-card";
import { ShopInfoCard } from "@/components/buyer/shop-info-card";

type ShopProfileViewProps = {
  shop: ShopProfile;
  listings: FoodListing[];
  backHref?: string;
  backLabel?: string;
  onGetDirections?: (shop: ShopProfile) => void;
  onReportListing?: (listingId: string) => void;
};

export function ShopProfileView({
  shop,
  listings,
  backHref = "/shop-profile",
  backLabel = "Back to shops",
  onGetDirections,
  onReportListing,
}: ShopProfileViewProps) {
  return (
    <main className="min-h-screen bg-[#F4F7F5]">
      <BuyerTopNav active="shops" />

      <section className="border-b border-[#DCE9E2] bg-[linear-gradient(180deg,#E9F5EE_0%,#F4F7F5_100%)]">
        <div className="mx-auto flex h-[180px] w-full max-w-[1440px] items-end px-6 pb-5 xl:px-[120px]">
          <div className="flex items-center gap-2 rounded-full bg-white/60 px-3 py-2 text-[#5B8C74] ring-1 ring-[#D7E8DF] backdrop-blur-sm">
            <Leaf className="size-4" aria-hidden="true" />
            <span className="text-[12px] font-semibold tracking-[0.01em]">Surplus partner shop</span>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1440px] px-6 pb-12 xl:px-[120px]">
        <Link
          href={backHref}
          className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-[#5B6B63] transition-colors hover:text-[#13211A]"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Link>

        <div className="mt-5 grid gap-10 xl:grid-cols-[400px_minmax(0,1fr)] xl:gap-[40px]">
          <ShopInfoCard shop={shop} onGetDirections={onGetDirections} />

          <section aria-labelledby="available-now-heading">
            <div className="flex items-center justify-between gap-4">
              <h2
                id="available-now-heading"
                className="text-[22px] font-extrabold tracking-[-0.01em] text-[#13211A]"
              >
                Available now ({listings.length})
              </h2>
            </div>

            {listings.length > 0 ? (
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                {listings.map((listing) => (
                  <FoodListingCard key={listing.id} listing={listing} onReport={onReportListing} />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-[20px] border border-dashed border-[#D5E2DB] bg-white p-10 text-center">
                <p className="text-[16px] font-bold text-[#13211A]">No items available right now</p>
                <p className="mt-2 text-[14px] text-[#5B6B63]">
                  Check back soon — this shop posts surplus when it’s ready.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
