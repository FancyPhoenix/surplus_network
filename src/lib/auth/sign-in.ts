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
 * Sends a sign-in code.
 *
 * This is a placeholder until a real auth provider/code flow is wired.
 * It intentionally does not call internal HTTP routes to avoid server-side
 * self-fetch issues and recursion.
 */
export async function sendSignInCode(
  _email: string,
  _role: SignInRole,
): Promise<SendCodeResult> {
  void _email;
  void _role;
  // TODO(auth): integrate Neon Auth / email OTP delivery. For now we report
  // that sign-in is not configured so the UI can show an honest error instead
  // of pretending a code was sent.
  return {
    ok: false,
    message: "Email sign-in is not configured yet. Please use the configured auth provider.",
  };
}
