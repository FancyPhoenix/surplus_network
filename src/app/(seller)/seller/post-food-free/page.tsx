import type { Metadata } from "next";
import { PostFoodFree } from "@/components/seller/post-food-free";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Post free food | Surplus",
  description: "List extra food for free so neighbours can pick it up.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Post food (free)" at /seller/post-food-free. */
export default async function SellerPostFoodFreePage() {
  // TODO: read the signed-in shop from auth instead of the example shop boundary.
  const shop = await getShopOwnerHome();

  return <PostFoodFree shopName={shop.shopName} approvalLabel={shop.approvalLabel} />;
}
