"use server";

import { revalidatePath } from "next/cache";
import { markListingSoldOutWithToken } from "@/lib/pickup";
import { updateListingQuantity } from "@/lib/seller/shop-owner-home";
import { getCurrentShopId } from "@/lib/seller/context";

/** Server action for the listing quantity stepper. */
export async function changeListingQuantity(
  listingId: string,
  quantity: number,
) {
  return updateListingQuantity(listingId, quantity);
}

export type ConfirmPickupState = {
  status: "idle" | "ok" | "error";
  message?: string;
};

/**
 * Shop enters the buyer's 6-digit pickup code. On a match, the post is marked
 * sold out and the buyer can finish verifying with the shop's own code.
 */
export async function confirmPickupCodeAction(
  _previous: ConfirmPickupState,
  formData: FormData,
): Promise<ConfirmPickupState> {
  void _previous;
  const listingId = String(formData.get("listingId") ?? "").trim();
  const buyerToken = String(formData.get("buyerToken") ?? "").trim();
  const shopId = await getCurrentShopId();
  if (!shopId) return { status: "error", message: "No shop found." };

  const result = await markListingSoldOutWithToken({
    listingId,
    shopId,
    buyerToken,
  });
  if (!result.ok) return { status: "error", message: result.message };

  revalidatePath("/seller/shop-owner-home");
  revalidatePath(`/food/${listingId}`);
  revalidatePath(`/food/${listingId}/report`);
  const left = result.data.quantityLeft;
  const qtyNote = left === 0 ? "Post is now sold out." : `${left} left on the post.`;
  return {
    status: "ok",
    message: result.data.verified
      ? `Codes matched and pickup verified. ${qtyNote}`
      : `Code matched. One item recorded as collected (${qtyNote}). Waiting for the buyer's code.`,
  };
}
