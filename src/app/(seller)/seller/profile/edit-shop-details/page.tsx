import type { Metadata } from "next";
import { SellerEditShopDetailsScreen } from "@/components/seller/seller-edit-shop-details";
import { redirect } from "next/navigation";
import { getShopDetailsForEdit } from "@/lib/seller/edit-shop-details";
import { getSellerProfile } from "@/lib/seller/profile";

export const metadata: Metadata = {
  title: "Edit shop details | Surplus",
  description: "Update your shop name, type, address, photo, and contact phone.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Edit shop details" at /seller/profile/edit-shop-details. */
export default async function SellerEditShopDetailsPage() {
  const details = await getShopDetailsForEdit();
  // No shop to edit (signed out or not a member): the seller start page handles both.
  if (!details) redirect("/seller/register-shop");
  const profile = await getSellerProfile();

  return <SellerEditShopDetailsScreen profile={profile} details={details} />;
}
