import { SearchForm } from "../search-form";

type HomeHeroProps = {
  query: string;
  keepParams: Record<string, string>;
};

/**
 * Green card at the top of the home screen: headline and search.
 * Location and profile live in the shared buyer header, so they are not repeated here.
 */
export function HomeHero({
  query,
  keepParams,
}: HomeHeroProps) {
  return (
    <section className="flex flex-col gap-4 rounded-card bg-brand-600 p-4 text-white lg:gap-4 lg:rounded-dialog lg:p-10">
      <h1 className="text-title lg:text-[2.125rem] lg:leading-[normal] lg:font-extrabold">
        Good food, saved from waste. Grab it before it’s gone.
      </h1>

      <SearchForm
        variant="hero"
        query={query}
        keepParams={keepParams}
        className="lg:max-w-105"
      />
    </section>
  );
}
