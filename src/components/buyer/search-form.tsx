import { Search } from "lucide-react";
import Form from "next/form";

const variants = {
  // Home hero: white field on the green background.
  hero: "h-11 rounded-btn bg-white focus-within:outline-white",
  // Plain page search: grey field used on listing screens.
  // Grey on the white phone band; white with a border on the grey desktop page.
  field: "h-11 rounded-btn bg-ink-100 focus-within:outline-brand-700 lg:border lg:border-ink-200 lg:bg-white",
};

type SearchFormProps = {
  variant: keyof typeof variants;
  query?: string;
  /** Filters to keep when searching, such as the active category. */
  keepParams?: Record<string, string>;
  /** Route that reads `?q=`. Defaults to the home feed. */
  action?: string;
  placeholder?: string;
  screenReaderLabel?: string;
  className?: string;
};

/** Search that sends `?q=` to a listing route, keeping the other filters. */
export function SearchForm({
  variant,
  query = "",
  keepParams = {},
  action = "/",
  placeholder = "Search food",
  screenReaderLabel = "Search food",
  className = "",
}: SearchFormProps) {
  return (
    <Form action={action} role="search" scroll={false} className={className}>
      <label
        className={`flex items-center gap-2.5 px-3.5 focus-within:outline-2 focus-within:outline-offset-2 ${variants[variant]}`}
      >
        <Search aria-hidden="true" className="size-4.5 shrink-0 text-ink-600" />
        <span className="sr-only">{screenReaderLabel}</span>
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent text-body font-medium text-ink-900 outline-none placeholder:text-ink-400"
        />
      </label>
      {Object.entries(keepParams).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
    </Form>
  );
}
