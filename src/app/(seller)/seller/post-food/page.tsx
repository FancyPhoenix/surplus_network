import type { Metadata } from "next";
import { PostFood } from "@/components/seller/post-food";
import { getPostAgainDraft } from "@/lib/seller/edit-food";
import { requireCanPostFood } from "@/lib/seller/onboarding";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const metadata: Metadata = {
  title: "Post food | Surplus",
  description: "List extra food at a discount or give it away for free.",
};

export const dynamic = "force-dynamic";

/**
 * Figma "Seller · Post food" with a Discount/Free toggle at /seller/post-food.
 * ?repeat=<listing id> ("Post again") starts from one of the shop's old posts.
 */
export default async function SellerPostFoodPage({
  searchParams,
}: PageProps<"/seller/post-food">) {
  // Until the shop is approved and has a location, the dashboard explains what's missing.
  await requireCanPostFood();
  const shop = await getShopOwnerHome();
  const { repeat } = await searchParams;
  const draft = repeat ? await getPostAgainDraft(repeat) : null;

  return (
    <PostFood
      key={draft ? String(repeat) : "new"}
      shopName={shop.shopName}
      approvalLabel={shop.approvalLabel}
      draft={draft}
    />
  );
}
