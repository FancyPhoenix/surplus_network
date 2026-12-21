"use client";

import { Check, Mail } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { submitSignInCode } from "@/app/(auth)/actions";
import {
  initialSignInState,
  signInDemo,
  type SignInRole,
} from "@/lib/auth/sign-in";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

const roleOptions: { value: SignInRole; label: string; href: string }[] = [
  { value: "buyer", label: "I want food", href: "/sign-in" },
  { value: "seller", label: "I own a food shop", href: "/seller/sign-in" },
];

/** Role toggle, email field and send-code action from the Figma sign-in screens. */
export function SignInForm({ role }: { role: SignInRole }) {
  const roleHref = role === "seller" ? "/seller/sign-in" : "/sign-in";
  const [state, formAction, pending] = useActionState(
    submitSignInCode.bind(null, role),
    initialSignInState,
  );
  // Controlled so the typed address stays put when the server returns an error.
  const [email, setEmail] = useState("");

  if (state.status === "sent") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card border border-ink-200 bg-white p-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-100 text-brand-600">
          <Check aria-hidden="true" className="size-6" strokeWidth={3} />
        </span>
        <h2 className="text-title text-ink-900">Check your email</h2>
        <p className="text-body-sm font-medium text-ink-600">
          We sent a 6-digit code to{" "}
          <span className="font-extrabold text-ink-900">{state.email}</span>.
        </p>
        <p className="rounded-xl bg-brand-50 px-3 py-2 text-caption font-semibold text-brand-700">
          Demo code: {state.code} — a real email will be sent once auth is connected.
        </p>
        <Link
          href={roleHref}
          className={`rounded-btn border-[1.5px] border-ink-200 px-4 py-3 text-body font-bold text-ink-900 hover:bg-ink-100 ${focusClasses}`}
        >
          Use another email
        </Link>
      </div>
    );
  }

  const error = state.status === "error" ? state : null;

  return (
    <div className="flex flex-col gap-3.5">
      <nav
        aria-label="Account type"
        className="grid grid-cols-2 gap-1 rounded-[14px] bg-ink-100 p-1"
      >
        {roleOptions.map(({ value, label, href }) => {
          const active = value === role;
          const classes = `flex items-center justify-center rounded-[11px] px-2 py-2.5 text-body-sm ${active ? "bg-white font-extrabold text-brand-700 shadow-[0_1px_4px_0_rgba(0,0,0,0.08)]" : "font-semibold text-ink-600 hover:bg-white/60"} ${focusClasses}`;

          return active ? (
            <span key={value} aria-current="page" className={classes}>
              {label}
            </span>
          ) : (
            <Link key={value} href={href} className={classes}>
              {label}
            </Link>
          );
        })}
      </nav>

      <form action={formAction} className="flex flex-col gap-3.5" noValidate>
        <label htmlFor="sign-in-email" className="text-body-sm font-bold text-ink-900">
          Email
        </label>

        <div
          className={`flex items-center gap-2.5 rounded-btn border-[1.5px] bg-white px-3.5 py-3.75 focus-within:ring-1 ${
            error?.field === "email"
              ? "border-danger-500 focus-within:border-danger-500 focus-within:ring-danger-500"
              : "border-ink-200 focus-within:border-brand-600 focus-within:ring-brand-600"
          }`}
        >
          <Mail aria-hidden="true" className="size-4.5 shrink-0 text-ink-600" />
          <input
            id="sign-in-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={signInDemo.emailPlaceholder}
            aria-invalid={error?.field === "email" || undefined}
            aria-describedby={error?.field === "email" ? "email-error" : undefined}
            className="min-w-0 flex-1 bg-transparent text-body-lg font-medium text-ink-900 outline-none placeholder:text-ink-400"
          />
        </div>

        {error?.field === "email" && (
          <p id="email-error" role="alert" className="text-caption font-semibold text-danger-600">
            {error.message}
          </p>
        )}
        {error && !error.field && (
          <p role="alert" className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-body-sm font-semibold text-danger-600">
            {error.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className={`flex w-full items-center justify-center rounded-btn bg-brand-600 px-4 py-3.75 text-button text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
        >
          {pending ? "Sending…" : "Send code"}
        </button>
      </form>

      <p className="text-caption font-medium text-ink-600">
        We’ll email you a 6-digit code. No password needed.
      </p>
      <p className="text-center text-micro font-medium text-ink-400">
        By continuing, you agree to the Terms and Privacy Policy.
      </p>
    </div>
  );
}
