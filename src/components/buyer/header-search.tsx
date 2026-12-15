"use client";

import { useSearchParams } from "next/navigation";
import { SearchForm } from "./search-form";

/** Top-nav search: reads the current filters from the URL so a search keeps them. */
export function HeaderSearch({ className }: { className?: string }) {
  const searchParams = useSearchParams();
  const keepParams: Record<string, string> = {};

  for (const name of ["tab", "category"]) {
    const value = searchParams.get(name);
    if (value) keepParams[name] = value;
  }

  return (
    <SearchForm
      variant="nav"
      query={searchParams.get("q") ?? ""}
      keepParams={keepParams}
      className={className}
    />
  );
}
