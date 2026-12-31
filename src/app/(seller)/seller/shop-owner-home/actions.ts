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
 * Shop enters the buyer's 6-digit pickup code and how many items were
 * collected. On a match, that quantity is deducted and the buyer can finish
 * verifying with the shop's own code.
 */
export async function confirmPickupCodeAction(
  _previous: ConfirmPickupState,
  formData: FormData,
): Promise<ConfirmPickupState> {
  void _previous;
  const listingId = String(formData.get("listingId") ?? "").trim();
  const buyerToken = String(formData.get("buyerToken") ?? "").trim();
  const quantity = formData.get("quantity");
  const shopId = await getCurrentShopId();
  if (!shopId) return { status: "error", message: "No shop found." };

  const result = await markListingSoldOutWithToken({
    listingId,
    shopId,
    buyerToken,
    quantity,
  });
  if (!result.ok) return { status: "error", message: result.message };

  revalidatePath("/seller/shop-owner-home");
  revalidatePath(`/food/${listingId}`);
  revalidatePath(`/food/${listingId}/report`);
  const { quantitySold, quantityLeft } = result.data;
  const qtyNote =
    quantityLeft === 0
      ? "Post is now sold out."
      : `${quantityLeft} left on the post.`;
  return {
    status: "ok",
    message: result.data.verified
      ? `Codes matched and pickup verified. ${quantitySold} collected — ${qtyNote}`
      : `Code matched. ${quantitySold} collected — ${qtyNote} Waiting for the buyer's code.`,
  };
}
