import type { Metadata } from "next";
import { ShopOwnerHomeScreen } from "@/components/seller/shop-owner-home";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Sold out / Ended posts | Surplus",
  description: "Review posts that sold out or whose pick-up window ended.",
};

export const dynamic = "force-dynamic";

/** Sold out / Ended tab at /seller/shop-owner-home-sold-out-ended. */
export default async function SellerHomeSoldOutEndedPage() {
  const data = await getShopOwnerHome();

  return <ShopOwnerHomeScreen data={data} initialListingTab="ended" />;
}
