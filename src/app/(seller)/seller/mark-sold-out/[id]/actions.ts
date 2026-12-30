"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { markListingSoldOutWithToken } from "@/lib/pickup";
import { getCurrentShopId } from "@/lib/seller/context";

/** Matches the buyer's 6-digit code, then marks the listing sold out. */
export async function confirmMarkSoldOut(formData: FormData): Promise<void> {
  const id = String(formData.get("listingId") ?? "").trim();
  const buyerToken = String(formData.get("buyerToken") ?? "").trim();
  const shopId = await getCurrentShopId();

  if (!shopId) {
    redirect(`/seller/mark-sold-out/${encodeURIComponent(id)}?error=no-shop`);
  }

  const result = await markListingSoldOutWithToken({
    listingId: id,
    shopId,
    buyerToken,
  });

  if (!result.ok) {
    redirect(
      `/seller/mark-sold-out/${encodeURIComponent(id)}?error=${encodeURIComponent(result.message)}`,
    );
  }

  revalidatePath("/seller/shop-owner-home");
  revalidatePath(`/food/${id}`);
  revalidatePath(`/food/${id}/report`);
  redirect(`/seller/shop-owner-home?sold-out=${encodeURIComponent(id)}`);
}
