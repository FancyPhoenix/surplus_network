import type { Metadata } from "next";
import { SellerEditShopDetailsScreen } from "@/components/seller/seller-edit-shop-details";
import { getSellerProfile } from "@/lib/seller/profile";

export const metadata: Metadata = {
  title: "Edit shop details | Surplus",
  description: "Update your shop name, type, address, photo, and contact phone.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Edit shop details" at /seller/profile/edit-shop-details. */
export default async function SellerEditShopDetailsPage() {
  // TODO: read the signed-in shop details from the backend.
  const profile = await getSellerProfile();

  return <SellerEditShopDetailsScreen profile={profile} />;
}
