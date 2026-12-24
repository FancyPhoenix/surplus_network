import type { Metadata } from "next";
import { ShopOwnerHomeScreen } from "@/components/seller/shop-owner-home";
import { requireSellerShop } from "@/lib/seller/onboarding";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Shop owner home | Surplus",
  description: "Manage your shop, listings and remaining stock.",
};

export const dynamic = "force-dynamic";

/**
 * Shop owner dashboard at /seller/shop-owner-home. Shows the pending,
 * not-approved or approved view according to the shop's real status.
 */
export default async function ShopOwnerHomePage() {
  await requireSellerShop();
  const data = await getShopOwnerHome();

  return <ShopOwnerHomeScreen data={data} />;
}
