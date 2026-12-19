import type { Metadata } from "next";
import { ShopOwnerHomeScreen } from "@/components/seller/shop-owner-home";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Shop pending approval | Surplus",
  description: "Your shop is being verified before you can post food.",
};

export const dynamic = "force-dynamic";

/** Pending-approval shop owner home at /seller/shop-owner-home-pending-apporval. */
export default async function ShopOwnerHomePendingApprovalPage() {
  const data = await getShopOwnerHome("pending");

  return <ShopOwnerHomeScreen data={data} />;
}
