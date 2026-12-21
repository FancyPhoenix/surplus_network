import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SellerEditFood } from "@/components/seller/seller-edit-food";
import { getSellerFoodForEdit } from "@/lib/seller/edit-food";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/seller/edit-food/[id]">): Promise<Metadata> {
  const listing = await getSellerFoodForEdit((await params).id);
  return {
    title: listing ? `Edit ${listing.name} | Surplus` : "Food not found | Surplus",
    description: "Update a food listing, price, quantity, pick-up time, and allergen note.",
  };
}

/** Figma "Seller · Edit food" at /seller/edit-food/[id]. */
export default async function SellerEditFoodPage({
  params,
}: PageProps<"/seller/edit-food/[id]">) {
  // TODO: read the signed-in seller's listing by id from the backend.
  const listing = await getSellerFoodForEdit((await params).id);
  if (!listing) notFound();

  return <SellerEditFood listing={listing} />;
}
