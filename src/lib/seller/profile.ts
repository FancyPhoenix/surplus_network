import { getShopOwnerHome } from "./shop-owner-home";

export type SellerProfile = {
  shopName: string;
  approvalLabel: string;
  approvedOnLabel: string;
  impactLine: string;
  mealsRescued: number;
  livePosts: number;
  itemsLeft: number;
  email: string;
  shopPreviewHref: string;
};

/**
 * Example seller profile values from the Figma "Seller · Profile" screens.
 *
 * TODO: replace with the signed-in seller/shop profile from the backend/auth
 * layer. This currently derives shop stats from the demo shop home boundary so
 * the profile and home stay consistent until real data exists.
 */
export async function getSellerProfile(): Promise<SellerProfile> {
  const shop = await getShopOwnerHome("approved");

  return {
    shopName: shop.shopName,
    approvalLabel: "Approved shop",
    approvedOnLabel: "You can post food. Approved on 10 Dec 2026.",
    impactLine: "186 meals rescued since you joined",
    mealsRescued: 186,
    livePosts: shop.stats.livePosts,
    itemsLeft: shop.stats.itemsLeft,
    // TODO: read the real account email from the signed-in seller session.
    email: "shwebakery@gmail.com",
    // TODO: use the signed-in shop's public slug.
    shopPreviewHref: "/shops/shwe-bakery",
  };
}
