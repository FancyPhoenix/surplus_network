import { Check } from "lucide-react";
import Image from "next/image";
import type { SignInRole } from "@/lib/auth/sign-in";

const copy: Record<
  SignInRole,
  { title: [string, string]; intro: string; bullets: string[] }
> = {
  buyer: {
    title: ["Good food shouldn’t", "go to waste."],
    intro:
      "Discounted and free food from shops near you. Walk in and pick it up before it’s gone.",
    bullets: [
      "Find surplus food near you",
      "Pick it up before closing time",
      "Pay at the shop, free food costs nothing",
    ],
  },
  seller: {
    title: ["Turn extra food into", "income, not waste."],
    intro:
      "Post leftover food in a minute. Nearby buyers walk in, pay at your counter and take it home.",
    bullets: [
      "Post food in under a minute",
      "Buyers pay you at the counter",
      "Show your shop cares about less waste",
    ],
  },
};

/** Green intro panel: rounded hero on mobile, full-height column on desktop. */
export function SignInHero({ role }: { role: SignInRole }) {
  const { title, intro, bullets } = copy[role];

  return (
    <section
      className={`flex flex-col gap-5 rounded-b-[32px] px-6 pt-3.5 pb-8 text-white lg:w-[640px] lg:shrink-0 lg:justify-center lg:gap-8 lg:rounded-none lg:px-[72px] lg:py-16 ${
        role === "seller" ? "bg-brand-700" : "bg-brand-600 lg:bg-brand-700"
      }`}
    >
      <Image
        src="/surplus-logo.svg"
        alt=""
        width={60}
        height={60}
        className="size-15 rounded-[20px] lg:hidden"
      />
      <Image
        src="/surplus-logo-mark-white.svg"
        alt=""
        width={180}
        height={180}
        className="hidden lg:block lg:size-45"
      />

      <h1 className="text-[1.75rem] leading-[2.125rem] font-extrabold lg:text-display">
        {title[0]}
        <br className="lg:hidden" /> {title[1]}
      </h1>
      <p className="text-body font-medium text-white/85 lg:text-body-lg lg:leading-7">
        {intro}
      </p>

      <ul className="hidden flex-col gap-3 pt-3 lg:flex">
        {bullets.map((bullet) => (
          <li key={bullet} className="flex items-center gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-brand-700">
              <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
            </span>
            <span className="text-body-lg font-semibold">{bullet}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
