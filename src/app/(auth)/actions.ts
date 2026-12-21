"use server";

import {
  sendSignInCode,
  type SignInRole,
  type SignInState,
} from "@/lib/auth/sign-in";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX = 254;

/**
 * Validates the email and asks the auth backend to send a 6-digit code.
 * Session creation will be added here (or in the callback route) once auth lands.
 */
export async function submitSignInCode(
  role: SignInRole,
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!email) {
    return {
      status: "error",
      field: "email",
      message: "Enter your email address.",
      email,
    };
  }

  if (email.length > EMAIL_MAX || !EMAIL_PATTERN.test(email)) {
    return {
      status: "error",
      field: "email",
      message: "Enter a valid email address.",
      email,
    };
  }

  const result = await sendSignInCode(email, role);
  if (!result.ok) {
    return { status: "error", message: result.message, email };
  }

  return { status: "sent", email, code: result.code };
}
