"use server";

import {
  markListingSoldOut,
  updateListingQuantity,
} from "@/lib/seller/shop-owner-home";

/** Server action for the listing quantity stepper. */
export async function changeListingQuantity(
  listingId: string,
  quantity: number,
) {
  return updateListingQuantity(listingId, quantity);
}

/** Server action for the "Mark sold out" button. */
export async function markSoldOut(listingId: string) {
  return markListingSoldOut(listingId);
}
