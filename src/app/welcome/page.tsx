import { ChevronRight, ShoppingBag, Store } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { stepHref } from "@/lib/onboarding";

export const metadata: Metadata = {
  title: "Welcome | Surplus Network",
  description: "Find discounted and free food that nearby shops have left over, or post your shop’s extra food.",
};

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

const roles = [
  {
    href: stepHref("food", 1),
    icon: ShoppingBag,
    title: "I want food",
    body: "Find discounted and free food nearby",
  },
  {
    href: stepHref("shop", 1),
    icon: Store,
    title: "I own a food shop",
    body: "Post extra food for people nearby",
  },
];

/** Onboarding starts here, once, for people new to the site (see src/lib/welcome.ts). */
export default function WelcomePage() {
  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
        <Image src="/surplus-logo.svg" alt="" width={80} height={80} className="mb-3" />
        <h1 className="text-h1-mobile text-ink-900 lg:text-h1">Welcome to Surplus Network</h1>
        <p className="max-w-[38ch] text-body-lg font-medium text-ink-600">
          Good food from nearby shops, saved from waste. What brings you here?
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {roles.map(({ href, icon: Icon, title, body }) => (
          <li key={href}>
            <Link
              href={href}
              className={`flex items-center gap-4 rounded-card border-[1.5px] border-ink-200 bg-white p-4 hover:border-brand-600 hover:bg-brand-50 ${focusClasses}`}
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-title text-ink-900">{title}</span>
                <span className="text-body-sm font-medium text-ink-600">{body}</span>
              </span>
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-ink-600" />
            </Link>
          </li>
        ))}
      </ul>

      <p className="pt-4 text-center text-body font-medium text-ink-600">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className={`inline-flex min-h-11 items-center rounded-badge font-bold text-brand-700 underline ${focusClasses}`}
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
