import type { Metadata } from "next";
import { SellerShopLocationScreen } from "@/components/seller/seller-shop-location";
import { getSellerShopLocation } from "@/lib/seller/profile-pages";
import { requireSellerShop } from "@/lib/seller/onboarding";
import { getSellerProfile } from "@/lib/seller/profile";

export const metadata: Metadata = {
  title: "Shop location | Surplus",
  description: "Set your shop location for buyer distance and directions.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Shop location" at /seller/profile/shop-location. */
export default async function SellerShopLocationPage() {
  await requireSellerShop();
  const location = await getSellerShopLocation();
  const profile = await getSellerProfile();

  return <SellerShopLocationScreen location={location} shopPreviewHref={profile.shopPreviewHref} />;
}
