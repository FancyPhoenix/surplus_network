"use server";

import { redirect } from "next/navigation";
import { updateDisplayName } from "@/lib/buyer/profile";

export type DisplayNameState = {
  status: "idle" | "error";
  message?: string;
  /** Kept after an error so the user doesn't retype it. */
  name?: string;
};

/** Saves the display name, then returns to the profile, which shows the new name and initials. */
export async function submitDisplayName(
  _previous: DisplayNameState,
  formData: FormData,
): Promise<DisplayNameState> {
  const name = String(formData.get("name") ?? "");
  const result = await updateDisplayName(name);
  if (!result.ok) return { status: "error", message: result.message, name };

  redirect("/profile");
}
