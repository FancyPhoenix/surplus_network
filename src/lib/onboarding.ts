import { BadgeCheck, CreditCard, HandCoins, Plus, Search, type LucideIcon } from "lucide-react";

export type OnboardingRole = "food" | "shop";

export type OnboardingStep = {
  title: string;
  body: string;
  /** A Lucide icon, or the path of a Figma icon in /public when Lucide has no match. */
  icon: LucideIcon | string;
};

type Action = { label: string; href: string };

type Onboarding = {
  steps: OnboardingStep[];
  /** The last step's buttons. */
  finish: Action;
  other: Action;
  /** Where Skip leads, for people who don't want the introduction. */
  skipTo: string;
};

/** The introduction for each kind of user; /welcome asks which one they are. */
export const onboarding: Record<OnboardingRole, Onboarding> = {
  food: {
    steps: [
      {
        title: "Find food near you",
        body: "Shops post food they have left over, at a lower price or free. You can look around without an account.",
        icon: Search,
      },
      {
        title: "Go before pick-up ends",
        body: "Each post shows how many are left and when pick-up ends. You can’t reserve, so food can sell out on the way.",
        icon: "/icons/how-it-works/walk.svg",
      },
      {
        title: "Pay at the shop",
        body: "There’s no online payment. Show the food page and pay at the counter. Free food costs nothing.",
        icon: CreditCard,
      },
    ],
    // Buyers don't need an account, so entering as a guest comes first.
    finish: { label: "Continue as guest", href: "/" },
    other: { label: "Sign in", href: "/sign-in" },
    skipTo: "/",
  },
  shop: {
    steps: [
      {
        title: "Post extra food",
        body: "Choose a lower price or give it away. Say how many you have and when pick-up ends.",
        icon: Plus,
      },
      {
        title: "Buyers pay at your counter",
        body: "People nearby come to your shop and pay you directly. Lower the amount as food goes; at zero, the post is marked sold out.",
        icon: HandCoins,
      },
      {
        title: "Register, then get approved",
        body: "Sign in with your email and add your shop’s details. Our team checks them, and then you can start posting.",
        icon: BadgeCheck,
      },
    ],
    // Signed-out owners sign in first and come back to the form.
    finish: { label: "Register your shop", href: "/seller/register-shop" },
    other: { label: "I already have a shop", href: "/seller/sign-in" },
    skipTo: "/seller/register-shop",
  },
};

export const stepHref = (role: OnboardingRole, step: number) => `/welcome/${role}/${step}`;

/** The step for an address such as /welcome/food/2, or null when there is none. */
export function findStep(role: string, step: string) {
  if (role !== "food" && role !== "shop") return null;
  const flow = onboarding[role];
  const number = flow.steps.findIndex((_, index) => String(index + 1) === step) + 1;
  if (number === 0) return null;
  return { role: role as OnboardingRole, flow, number, step: flow.steps[number - 1] };
}
