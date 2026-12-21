import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SellerMarkSoldOutScreen } from "@/components/seller/seller-mark-sold-out";
import { getListingForMarkSoldOut } from "@/lib/seller/mark-sold-out";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/seller/mark-sold-out/[id]">): Promise<Metadata> {
  const listing = await getListingForMarkSoldOut((await params).id);
  return {
    title: listing ? `Mark ${listing.name} sold out | Surplus` : "Listing not found | Surplus",
    description: "Confirm that this food listing should be marked as sold out.",
  };
}

/** Figma "Seller · Mark sold out (confirm)" at /seller/mark-sold-out/[id]. */
export default async function SellerMarkSoldOutPage({
  params,
  searchParams,
}: PageProps<"/seller/mark-sold-out/[id]">) {
  // TODO: read the signed-in seller's listing by id from the backend.
  const [home, confirmation, query] = await Promise.all([
    getShopOwnerHome(),
    getListingForMarkSoldOut((await params).id),
    searchParams,
  ]);
  if (!confirmation) notFound();

  const errorMessage =
    query.error === "mark-failed"
      ? "We couldn’t mark this listing as sold out. Please try again."
      : undefined;

  return (
    <SellerMarkSoldOutScreen
      home={home}
      confirmation={confirmation}
      errorMessage={errorMessage}
    />
  );
}
