import type { Metadata } from "next";
import { SellerShopLocationScreen } from "@/components/seller/seller-shop-location";
import { getSellerShopLocation } from "@/lib/seller/profile-pages";

export const metadata: Metadata = {
  title: "Shop location | Surplus",
  description: "Set your shop location for buyer distance and directions.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Shop location" at /seller/profile/shop-location. */
export default async function SellerShopLocationPage() {
  // TODO: read the signed-in shop location from the backend.
  const location = await getSellerShopLocation();

  return <SellerShopLocationScreen location={location} shopPreviewHref="/shops/shwe-bakery" />;
}
