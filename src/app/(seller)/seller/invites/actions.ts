"use server";

import { redirect } from "next/navigation";
import { acceptInvite, declineInvite } from "@/lib/seller/team";

function backToInvites(error?: string): never {
  redirect(error ? `/seller/invites?error=${encodeURIComponent(error)}` : "/seller/invites");
}

/** Accepts the invite and opens the shop's seller home. */
export async function acceptInviteAction(formData: FormData): Promise<void> {
  const result = await acceptInvite(formData.get("inviteId"));
  if (!result.ok) backToInvites(result.message);
  redirect("/seller/shop-owner-home");
}

export async function declineInviteAction(formData: FormData): Promise<void> {
  const result = await declineInvite(formData.get("inviteId"));
  backToInvites(result.ok ? undefined : result.message);
}
