import type { Metadata } from "next";
import { PostFood } from "@/components/seller/post-food";
import { requireCanPostFood } from "@/lib/seller/onboarding";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Post food | Surplus",
  description: "List extra food at a discount or give it away for free.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Post food" with a Discount/Free toggle at /seller/post-food. */
export default async function SellerPostFoodPage() {
  // Until the shop is approved and has a location, the dashboard explains what's missing.
  await requireCanPostFood();
  const shop = await getShopOwnerHome();

  return <PostFood shopName={shop.shopName} approvalLabel={shop.approvalLabel} />;
}
