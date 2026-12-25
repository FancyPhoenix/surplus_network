"use client";

import { Check, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { signInDemo, type SignInRole } from "@/lib/auth/sign-in";
import { safeReturnPath } from "@/lib/auth/return-to";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

const roleOptions: { value: SignInRole; label: string; href: string }[] = [
  { value: "buyer", label: "I want food", href: "/sign-in" },
  { value: "seller", label: "I own a food shop", href: "/seller/sign-in" },
];

/** Role toggle, email + OTP sign-in using Neon Managed Auth. */
export function SignInForm({ role }: { role: SignInRole }) {
  const router = useRouter();
  // Back to the page they were trying to open (?next=…), if any. Otherwise
  // buyers continue to the location step (skipped automatically once a
  // location is saved); sellers set their shop location when registering.
  const destination = role === "seller" ? "/seller/shop-owner-home" : "/allow-location";
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ field?: "email" | "otp"; message: string } | null>(null);

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalized = email.trim().toLowerCase();
    if (!normalized) return setError({ field: "email", message: "Enter your email address." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return setError({ field: "email", message: "Enter a valid email address." });
    setPending(true);
    try {
      const { error: err } = await authClient.emailOtp.sendVerificationOtp({ email: normalized, type: "sign-in" });
      if (err) {
        const status = (err as { status?: number }).status;
        const msg =
          status === 503
            ? "Sign-in isn’t configured on this deployment. Please try again later."
            : err.message || "Could not send code. Please try again.";
        return setError({ message: msg });
      }
      setSent(true);
    } catch (e) {
      const message = e instanceof Error && e.message ? e.message : "Could not send code. Please try again.";
      setError({ message });
    } finally {
      setPending(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const code = otp.trim();
    if (code.length < 6) return setError({ field: "otp", message: "Enter the 6-digit code." });
    setPending(true);
    try {
      const { error: err } = await authClient.signIn.emailOtp({ email: email.trim().toLowerCase(), otp: code });
      if (err) {
        const status = (err as { status?: number }).status;
        return setError({
          message:
            status === 503
              ? "Sign-in isn’t configured on this deployment. Please try again later."
              : err.message || "Invalid or expired code.",
        });
      }
      const returnTo = safeReturnPath(new URLSearchParams(window.location.search).get("next"));
      router.push(returnTo ?? destination);
      router.refresh();
    } catch (e) {
      setError({ message: e instanceof Error && e.message ? e.message : "Sign-in failed. Please try again." });
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-col items-center gap-2 rounded-card border border-ink-200 bg-white p-6 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand-100 text-brand-600">
            <Check aria-hidden="true" className="size-6" strokeWidth={3} />
          </span>
          <h2 className="text-title text-ink-900">Check your email</h2>
          <p className="text-body-sm font-medium text-ink-600">
            We sent a 6-digit code to <span className="font-extrabold text-ink-900">{email.trim().toLowerCase()}</span>.
          </p>
        </div>
        <form onSubmit={handleVerify} className="flex flex-col gap-3.5" noValidate>
          <label htmlFor="sign-in-otp" className="text-body-sm font-bold text-ink-900">6-digit code</label>
          <input
            id="sign-in-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            aria-invalid={error?.field === "otp" || undefined}
            className="w-full rounded-btn border-[1.5px] border-ink-200 bg-white px-3.5 py-3.75 text-body-lg font-medium text-ink-900 outline-none placeholder:text-ink-400 focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
          />
          {error?.field === "otp" && <p role="alert" className="text-caption font-semibold text-danger-600">{error.message}</p>}
          {error && !error.field && <p role="alert" className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-body-sm font-semibold text-danger-600">{error.message}</p>}
          <button type="submit" disabled={pending} className={`flex w-full items-center justify-center rounded-btn bg-brand-600 px-4 py-3.75 text-button text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}>
            {pending ? "Verifying…" : "Verify code"}
          </button>
        </form>
        <button type="button" onClick={() => { setSent(false); setOtp(""); setError(null); }} className={`rounded-btn border-[1.5px] border-ink-200 px-4 py-3 text-body font-bold text-ink-900 hover:bg-ink-100 ${focusClasses}`}>
          Use another email
        </button>
      </div>
    );
  }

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

      <form onSubmit={handleSendCode} className="flex flex-col gap-3.5" noValidate>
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
        By continuing, you agree to the{" "}
        <Link
          href={role === "seller" ? "/terms#shops" : "/terms#buyers"}
          className={`font-bold text-brand-700 underline hover:text-brand-600 ${focusClasses}`}
        >
          Terms
        </Link>{" "}
        and{" "}
        <Link
          href={role === "seller" ? "/terms#shops" : "/terms#buyers"}
          className={`font-bold text-brand-700 underline hover:text-brand-600 ${focusClasses}`}
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
