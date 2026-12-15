import { Search } from "lucide-react";
import Form from "next/form";

const variants = {
  // Mobile home header: white field on the green background.
  hero: "h-11 rounded-btn bg-white focus-within:outline-white",
  // Desktop top nav: grey field on the white bar.
  nav: "h-10 rounded-xl bg-ink-100 focus-within:outline-brand-600",
};

type SearchFormProps = {
  variant: keyof typeof variants;
  query?: string;
  /** Filters to keep when searching, such as the active tab. */
  keepParams?: Record<string, string>;
  className?: string;
};

/** Search that sends `?q=` to the home feed, keeping the other filters. */
export function SearchForm({
  variant,
  query = "",
  keepParams = {},
  className = "",
}: SearchFormProps) {
  return (
    <Form action="/" role="search" scroll={false} className={className}>
      <label
        className={`flex items-center gap-2.5 px-3.5 focus-within:outline-2 focus-within:outline-offset-2 ${variants[variant]}`}
      >
        <Search aria-hidden="true" className="size-4.5 shrink-0 text-ink-600" />
        <span className="sr-only">Search food or shops</span>
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search food or shops"
          className="w-full min-w-0 bg-transparent text-body font-medium text-ink-900 outline-none placeholder:text-ink-400"
        />
      </label>
      {Object.entries(keepParams).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
    </Form>
  );
}
