import type { Metadata } from "next";
import { ShopOwnerHomeScreen } from "@/components/seller/shop-owner-home";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Shop owner home | Surplus",
  description: "Manage your shop, listings and remaining stock.",
};

export const dynamic = "force-dynamic";

/** Shop owner dashboard at /seller/shop-owner-home. */
export default async function ShopOwnerHomePage() {
  const data = await getShopOwnerHome();

  return <ShopOwnerHomeScreen data={data} />;
}
