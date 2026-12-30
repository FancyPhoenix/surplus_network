"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { reviews } from "@/db/schema";
import { getCurrentBuyerId } from "@/lib/buyer/context";
import {
  confirmPickupWithShopToken,
  generateBuyerPickupToken,
  getVerifiedPickupForListing,
  hasVerifiedPickupForListing,
} from "@/lib/pickup";

export type PickupActionState = {
  status: "idle" | "ok" | "error";
  message?: string;
  buyerToken?: string;
  verified?: boolean;
};

export type ReviewActionState = {
  status: "idle" | "sent" | "error";
  message?: string;
};

function revalidatePickup(foodId: string) {
  revalidatePath(`/food/${foodId}`);
  revalidatePath(`/food/${foodId}/report`);
  revalidatePath("/seller/shop-owner-home");
}

/** Creates or rotates the buyer's 6-digit pickup code and notifies the shop. */
export async function generatePickupCodeAction(
  foodId: string,
  _previous: PickupActionState,
  _formData: FormData,
): Promise<PickupActionState> {
  void _previous;
  void _formData;
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) {
    return { status: "error", message: "Sign in to get a pickup code." };
  }

  const result = await generateBuyerPickupToken(foodId, buyerId);
  if (!result.ok) return { status: "error", message: result.message };

  revalidatePickup(foodId);
  return {
    status: "ok",
    buyerToken: result.data.buyerToken,
    message: "Show this code at the shop. They will give you their own code.",
  };
}

/** The buyer enters the shop's 6-digit code to finish verifying the pickup. */
export async function confirmShopPickupCodeAction(
  foodId: string,
  _previous: PickupActionState,
  formData: FormData,
): Promise<PickupActionState> {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) {
    return { status: "error", message: "Sign in to verify your pickup." };
  }

  const result = await confirmPickupWithShopToken({
    listingId: foodId,
    buyerId,
    shopToken: formData.get("shopToken"),
  });
  if (!result.ok) return { status: "error", message: result.message };

  revalidatePickup(foodId);
  return result.data.verified
    ? {
        status: "ok",
        verified: true,
        message: "Pickup verified! You can now leave a review or report a problem.",
      }
    : {
        status: "ok",
        verified: false,
        message: "Code matched. Once the shop confirms your pickup code, you can review or report.",
      };
}

/** Only buyers with a verified in-person pickup can leave a shop review. */
export async function submitPickupReviewAction(
  foodId: string,
  _previous: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return { status: "error", message: "Sign in to leave a review." };

  const rating = Number(formData.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { status: "error", message: "Choose between 1 and 5 stars." };
  }

  const pickup = await getVerifiedPickupForListing(foodId, buyerId);
  if (!pickup) {
    return {
      status: "error",
      message: "Verify your pickup at the shop before leaving a review.",
    };
  }

  const inserted = await getDb()
    .insert(reviews)
    .values({ orderId: pickup.orderId, shopId: pickup.shopId, rating })
    .onConflictDoNothing()
    .returning({ id: reviews.id });

  revalidatePath(`/food/${foodId}`);
  revalidatePath(`/shops/${pickup.shopId}`);
  return inserted.length > 0
    ? { status: "sent" }
    : { status: "error", message: "You already reviewed this pickup." };
}

/** Server-side guard used by the report page and the report action. */
export async function canBuyerReportListing(
  foodId: string,
  buyerId: string | null,
): Promise<boolean> {
  if (!buyerId) return false;
  return hasVerifiedPickupForListing(foodId, buyerId);
}
