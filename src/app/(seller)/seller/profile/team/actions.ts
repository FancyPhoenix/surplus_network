"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  changeMemberRole,
  inviteMember,
  removeMember,
  revokeInvite,
} from "@/lib/seller/team";

export type InviteFormState = {
  status: "idle" | "sent" | "error";
  message?: string;
  /** Kept after an error so the owner doesn't retype it. */
  email?: string;
};

/** Invite form (useActionState): owner invites someone by email. */
export async function submitInvite(
  _previous: InviteFormState,
  formData: FormData,
): Promise<InviteFormState> {
  const email = String(formData.get("email") ?? "");
  const result = await inviteMember(email, formData.get("role"));
  if (!result.ok) return { status: "error", message: result.message, email };

  refresh();
  return {
    status: "sent",
    message: `Invite sent to ${result.value.email}. They join by signing in as a seller with that email.`,
  };
}

/** Sends the owner back to the team page, with an error message if one is given. */
function backToTeam(error?: string): never {
  redirect(
    error
      ? `/seller/profile/team?error=${encodeURIComponent(error)}`
      : "/seller/profile/team",
  );
}

export async function revokeInviteAction(formData: FormData): Promise<void> {
  const result = await revokeInvite(formData.get("inviteId"));
  backToTeam(result.ok ? undefined : result.message);
}

export async function changeRoleAction(formData: FormData): Promise<void> {
  const result = await changeMemberRole(formData.get("userId"), formData.get("role"));
  backToTeam(result.ok ? undefined : result.message);
}

export async function removeMemberAction(formData: FormData): Promise<void> {
  const userId = formData.get("userId");
  const leaving = formData.get("leaving") === "yes";
  const result = await removeMember(userId);
  if (!result.ok) backToTeam(result.message);
  // Someone who left no longer has a shop: send them to the seller start page.
  if (leaving) redirect("/seller/register-shop");
  backToTeam();
}
