import { getDb } from "@/db";
import { shops, listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isOnOffer } from "@/lib/listing";
import { getCurrentShopId } from "./context";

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
 * Seller profile values from the database.
 */
export async function getSellerProfile(): Promise<SellerProfile> {
  const shopId = await getCurrentShopId();
  if (!shopId) {
    return {
      shopName: "",
      approvalLabel: "Not approved",
      approvedOnLabel: "",
      impactLine: "No meals rescued yet.",
      mealsRescued: 0,
      livePosts: 0,
      itemsLeft: 0,
      email: "",
      shopPreviewHref: "/",
    };
  }

  const db = getDb();
  const shop = await db
    .select({
      id: shops.id,
      name: shops.name,
      isApproved: shops.isApproved,
      createdAt: shops.createdAt,
    })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) {
    return {
      shopName: "",
      approvalLabel: "Not approved",
      approvedOnLabel: "",
      impactLine: "No meals rescued yet.",
      mealsRescued: 0,
      livePosts: 0,
      itemsLeft: 0,
      email: "",
      shopPreviewHref: "/",
    };
  }

  const s = shop[0];
  const approvedOn = s.createdAt
    ? new Date(s.createdAt).toLocaleDateString()
    : "";

  const shopListings = await db
    .select({
      id: listings.id,
      quantityLeft: listings.quantityLeft,
      status: listings.status,
      pickupUntil: listings.pickupUntil,
    })
    .from(listings)
    .where(eq(listings.shopId, s.id));

  const live = shopListings.filter((l) => isOnOffer(l));
  const livePosts = live.length;
  const itemsLeft = live.reduce(
    (sum: number, l) => sum + Number(l.quantityLeft),
    0,
  );

  return {
    shopName: s.name,
    approvalLabel: s.isApproved ? "Approved shop" : "Pending approval",
    approvedOnLabel: approvedOn
      ? `You can post food. Approved on ${approvedOn}.`
      : "You can post food.",
    impactLine: `${itemsLeft} items left across ${livePosts} live posts`,
    mealsRescued: 0,
    livePosts,
    itemsLeft,
    email: "",
    shopPreviewHref: `/shops/${s.id}`,
  };
}
