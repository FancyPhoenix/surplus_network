import { Leaf } from "lucide-react";
import { currentBuyer } from "@/lib/buyer/mock-data";
import { SearchForm } from "../search-form";

type HomeHeroProps = {
  query: string;
  keepParams: Record<string, string>;
};

/**
 * Green card at the top of the home screen: headline, search and impact chip.
 * Location and profile live in the shared buyer header, so they are not repeated here.
 */
export function HomeHero({ query, keepParams }: HomeHeroProps) {
  return (
    <section className="flex flex-col gap-4 rounded-card bg-brand-600 p-4 text-white lg:gap-4 lg:rounded-dialog lg:p-10">
      <h1 className="text-title lg:text-[34px] lg:leading-[normal] lg:font-extrabold">
        Good food, saved from waste. Grab it before it’s gone.
      </h1>

      <SearchForm
        variant="hero"
        query={query}
        keepParams={keepParams}
        className="lg:max-w-105"
      />

      <p className="flex items-center gap-2 rounded-xl bg-brand-700 px-3 py-2.25 text-caption font-semibold lg:self-start lg:px-3.5 lg:text-body-sm">
        <Leaf aria-hidden="true" className="size-4 shrink-0 text-brand-100" />
        You rescued {currentBuyer.mealsRescuedThisMonth} meals this month —
        thank you!
      </p>
    </section>
  );
}
