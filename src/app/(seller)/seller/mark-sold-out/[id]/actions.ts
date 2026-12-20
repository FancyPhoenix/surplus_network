"use server";

import { redirect } from "next/navigation";
import { markListingSoldOut } from "@/lib/seller/shop-owner-home";

/** Confirms the dialog and returns the seller to the home with the new status. */
export async function confirmMarkSoldOut(formData: FormData): Promise<void> {
  const id = String(formData.get("listingId") ?? "").trim();
  const result = await markListingSoldOut(id);

  if (!result.ok) {
    redirect(`/seller/mark-sold-out/${encodeURIComponent(id)}?error=mark-failed`);
  }

  redirect(`/seller/shop-owner-home?sold-out=${encodeURIComponent(id)}`);
}
