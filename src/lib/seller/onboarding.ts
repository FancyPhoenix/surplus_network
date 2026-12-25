/**
 * Seller onboarding stage, read from the database on every request.
 *
 *   signed out ─► /seller/sign-in
 *   no shop    ─► /seller/register-shop  (fill in shop info, submit for review)
 *   pending    ─► home shows "Your shop is being verified"
 *   rejected   ─► home shows the admin's reason; fixing the details resubmits
 *   approved   ─► full dashboard; posting also needs the shop location
 *
 * Pages call the `require…` helpers, so a seller can never land on a screen
 * that does not fit their stage (for example the form for a second shop).
 */

import { cache } from "react";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { getCurrentShopMembership, getCurrentUserId, type ShopRole } from "./context";

export type ShopStage = "pending" | "rejected" | "approved";

export type SellerShopState = {
  stage: ShopStage;
  shopId: string;
  role: ShopRole;
  hasLocation: boolean;
  /** The admin's reason, when the shop was rejected. */
  rejectionReason: string | null;
};

export type SellerState =
  | { stage: "signed-out" }
  | { stage: "no-shop" }
  | SellerShopState;

const SIGN_IN = "/seller/sign-in";
const REGISTER = "/seller/register-shop";
export const SELLER_HOME = "/seller/shop-owner-home";

/** Where the signed-in user is in seller onboarding. Cached per render. */
export const getSellerState = cache(async (): Promise<SellerState> => {
  if (!(await getCurrentUserId())) return { stage: "signed-out" };

  const membership = await getCurrentShopMembership();
  if (!membership) return { stage: "no-shop" };

  const [shop] = await getDb()
    .select({
      isApproved: shops.isApproved,
      rejectedAt: shops.rejectedAt,
      rejectionReason: shops.rejectionReason,
      latitude: shops.latitude,
      longitude: shops.longitude,
    })
    .from(shops)
    .where(eq(shops.id, membership.shopId))
    .limit(1);
  if (!shop) return { stage: "no-shop" };

  return {
    stage: shop.isApproved ? "approved" : shop.rejectedAt ? "rejected" : "pending",
    shopId: membership.shopId,
    role: membership.role,
    hasLocation: shop.latitude !== null && shop.longitude !== null,
    rejectionReason: shop.isApproved ? null : shop.rejectionReason,
  };
});

/** True when the shop may post food: approved and with a location set. */
export function canPostFood(state: SellerShopState): boolean {
  return state.stage === "approved" && state.hasLocation;
}

/** For pages that need a shop: sends everyone else to sign-in or registration. */
export async function requireSellerShop(): Promise<SellerShopState> {
  const state = await getSellerState();
  if (state.stage === "signed-out") redirect(SIGN_IN);
  if (state.stage === "no-shop") redirect(REGISTER);
  return state;
}

/** For the registration page: people who already have a shop go home instead. */
export async function requireNoShop(): Promise<void> {
  const state = await getSellerState();
  if (state.stage === "signed-out") redirect(SIGN_IN);
  if (state.stage !== "no-shop") redirect(SELLER_HOME);
}

/** For posting food: only approved shops with a location; others go home. */
export async function requireCanPostFood(): Promise<SellerShopState> {
  const state = await requireSellerShop();
  if (!canPostFood(state)) redirect(SELLER_HOME);
  return state;
}
