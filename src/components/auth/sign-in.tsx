import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { SignInRole } from "@/lib/auth/sign-in";
import { SignInForm } from "./sign-in-form";
import { SignInHero } from "./sign-in-hero";

/** Role-specific sign-in screen: stacked on mobile, split panel on desktop. */
export function SignIn({ role }: { role: SignInRole }) {
  return (
    <main className="min-h-screen bg-white lg:flex">
      <SignInHero role={role} />

      <section className="px-6 py-6 lg:flex lg:flex-1 lg:items-center lg:justify-center lg:px-10 lg:py-12">
        <div className="w-full lg:flex lg:w-[420px] lg:flex-col lg:gap-5">
          {/* The home page is public, so this works for signed-out visitors too. */}
          <Link
            href="/"
            className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1.5 self-start rounded-btn px-2 text-body-sm font-bold text-ink-600 transition-colors hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 lg:mb-0"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to home
          </Link>
          <h2 className="hidden text-h2 font-extrabold text-ink-900 lg:block">
            Sign in or create an account
          </h2>
          <SignInForm role={role} />
        </div>
      </section>
    </main>
  );
}
