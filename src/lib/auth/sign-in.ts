/** Role shown by the Figma role toggle on the sign-in screens. */
export type SignInRole = "buyer" | "seller";

/** Form state shared by the server action and the client form. */
export type SignInState = {
  status: "idle" | "sent" | "error";
  /** Submitted email, kept after an error so the user doesn't retype it. */
  email?: string;
  /** Demo-only code returned by the placeholder backend. */
  code?: string;
  message?: string;
  field?: "email";
};

export const initialSignInState: SignInState = { status: "idle" };

/** Example values from the design; real values will come from the auth service. */
export const signInDemo = {
  emailPlaceholder: "you@example.com",
  code: "123456",
};

type SendCodeResult = { ok: true; code: string } | { ok: false; message: string };

/**
 * Placeholder auth backend for the email-code sign-in flow.
 *
 * Replace the body with a POST to the auth service (which sends the real code)
 * once it exists. The server action and UI depend only on this contract, so no
 * frontend changes are needed then.
 */
export async function sendSignInCode(
  email: string,
  role: SignInRole,
): Promise<SendCodeResult> {
  // TODO: send { email, role } to the auth service and return its result.
  void email;
  void role;

  return { ok: true, code: signInDemo.code };
}
