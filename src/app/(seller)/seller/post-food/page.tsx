import type { Metadata } from "next";
import { PostFood } from "@/components/seller/post-food";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Post food | Surplus",
  description: "List extra food at a discount or give it away for free.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Post food" with a Discount/Free toggle at /seller/post-food. */
export default async function SellerPostFoodPage() {
  // TODO: read the signed-in shop from auth instead of the example shop boundary.
  const shop = await getShopOwnerHome();

  return <PostFood shopName={shop.shopName} approvalLabel={shop.approvalLabel} />;
}
