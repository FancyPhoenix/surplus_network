import {
  ChevronLeft,
  CreditCard,
  Flag,
  Search,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SettingsSidebar } from "@/components/buyer/profile/settings-sidebar";

export const metadata: Metadata = { title: "How it works | Surplus Network" };

/** A Lucide icon, or the path of a Figma icon in /public when Lucide has no match. */
const steps: { title: string; body: string; icon: LucideIcon | string }[] = [
  {
    title: "Find food nearby",
    body: "Browse discounted and free food from approved shops, nearest first.",
    icon: Search,
  },
  {
    title: "Go before the pick-up time",
    body: "Check how many are left, then tap Get directions. Items can sell out on the way.",
    icon: "/icons/how-it-works/walk.svg",
  },
  {
    title: "Pay at the shop",
    body: "There’s no online payment. Show the food page and pay at the counter — free food costs nothing.",
    icon: CreditCard,
  },
  {
    title: "Tell us if something’s wrong",
    body: "Wrong price or unsafe food? Tap Report. Items reported by several buyers are hidden until checked.",
    icon: Flag,
  },
];

export default function HowItWorksPage() {
  return (
    <>
      {/* Mobile back button and title (Figma "Top bar"), below the shared header. */}
      <div className="flex items-center gap-3 pb-4.5 lg:hidden">
        <Link
          href="/profile"
          aria-label="Back"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-ink-900 hover:bg-ink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          <ChevronLeft aria-hidden="true" className="size-4.5" />
        </Link>
        <h1 className="text-title text-ink-900">How it works</h1>
      </div>

      <div className="lg:flex lg:items-stretch lg:gap-6">
        <div className="hidden lg:flex">
          <SettingsSidebar active="how-it-works" />
        </div>

        {/* Desktop settings panel; on mobile the steps sit straight on the page. */}
        <div className="flex flex-col gap-3.5 lg:min-h-[calc(100vh-12rem)] lg:min-w-0 lg:flex-1 lg:gap-4 lg:rounded-[20px] lg:border lg:border-ink-200 lg:bg-white lg:px-9 lg:pt-8 lg:pb-9">
          <div className="hidden flex-col gap-1 pb-2 lg:flex">
            <h1 className="text-h2 text-ink-900">How it works</h1>
            <p className="text-body font-medium text-ink-600">
              Rescue good food in four steps
            </p>
          </div>

          <ol className="flex flex-col gap-3.5 lg:gap-4">
            {steps.map(({ title, body, icon: Icon }, index) => (
              <li
                key={title}
                className="flex items-start gap-3.5 rounded-card border border-ink-200 bg-white p-4"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                  {typeof Icon === "string" ? (
                    <Image src={Icon} alt="" width={22} height={22} />
                  ) : (
                    <Icon aria-hidden="true" className="size-5.5" />
                  )}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 className="text-body-lg font-extrabold text-ink-900">
                    {index + 1}. {title}
                  </h2>
                  <p className="text-body-sm font-medium text-ink-600">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
