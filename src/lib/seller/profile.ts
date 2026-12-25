import { cache } from "react";
import { getDb } from "@/db";
import { shops, listings } from "@/db/schema";
import { and, count, eq, gt, sql } from "drizzle-orm";
import { SHOP_TIME_ZONE } from "@/lib/time";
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

function approvalDetail(shop: { isApproved: boolean; approvedAt: Date | null; rejectedAt: Date | null }) {
  if (shop.isApproved) {
    if (!shop.approvedAt) return "You can post food.";
    const day = shop.approvedAt.toLocaleDateString("en-US", {
      timeZone: SHOP_TIME_ZONE,
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `You can post food. Approved on ${day}.`;
  }
  return shop.rejectedAt
    ? "Fix your shop details and save them to send your shop for review again."
    : "An admin is checking your shop. You can post food once it’s approved.";
}

/**
 * Seller profile values from the database. Cached per render.
 */
export const getSellerProfile = cache(async (): Promise<SellerProfile> => {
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
      approvedAt: shops.approvedAt,
      rejectedAt: shops.rejectedAt,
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
  const [live] = await db
    .select({
      posts: count(),
      items: sql<number>`coalesce(sum(${listings.quantityLeft}), 0)`.mapWith(Number),
    })
    .from(listings)
    .where(
      and(
        eq(listings.shopId, s.id),
        eq(listings.status, "available"),
        gt(listings.quantityLeft, 0),
        gt(listings.pickupUntil, sql`now()`),
      ),
    );
  const livePosts = live?.posts ?? 0;
  const itemsLeft = live?.items ?? 0;

  return {
    shopName: s.name,
    approvalLabel: s.isApproved ? "Approved shop" : s.rejectedAt ? "Not approved" : "Pending approval",
    approvedOnLabel: approvalDetail(s),
    impactLine: `${itemsLeft} items left across ${livePosts} live posts`,
    mealsRescued: 0,
    livePosts,
    itemsLeft,
    email: "",
    shopPreviewHref: `/shops/${s.id}`,
  };
});
