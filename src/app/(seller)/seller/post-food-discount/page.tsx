import type { Metadata } from "next";
import { PostFoodDiscount } from "@/components/seller/post-food-discount";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Post food at a discount | Surplus",
  description: "List extra food at a discount so neighbours can pick it up.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Post food (discount)" at /seller/post-food-discount. */
export default async function SellerPostFoodDiscountPage() {
  // TODO: read the signed-in shop from auth instead of the example shop boundary.
  const shop = await getShopOwnerHome();

  return <PostFoodDiscount shopName={shop.shopName} approvalLabel={shop.approvalLabel} />;
}
