/** Role shown by the Figma role toggle on the sign-in screens. */
export type SignInRole = "buyer" | "seller";

/** Form state shared by the server action and the client form. */
export type SignInState = {
  status: "idle" | "sent" | "error";
  /** Submitted email, kept after an error so the user doesn't retype it. */
  email?: string;
  /** Message for error states. */
  message?: string;
  field?: "email";
};

export const initialSignInState: SignInState = { status: "idle" };

/** Example placeholder values from the design. */
export const signInDemo = {
  emailPlaceholder: "you@example.com",
};

type SendCodeResult = { ok: true } | { ok: false; message: string };

/**
 * Sends a sign-in code via the auth API route.
 *
 * Fronts `/api/auth/sign-in` so the caller doesn't need to know the transport.
 * Once a real auth provider is connected, this is the only module that needs
 * changing; the server action and UI depend only on this contract.
 */
export async function sendSignInCode(
  email: string,
  role: SignInRole,
): Promise<SendCodeResult> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/auth/sign-in`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, role }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: false, message: body.error ?? "Failed to send code." };
  }

  return { ok: true };
}
