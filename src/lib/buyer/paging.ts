/** Items shown at first, and added by each "Show more". */
export const PAGE_SIZE = 50;
const MAX_SHOWN = 500;

/** Reads `?show=100`: how many items to list. */
export function parseShown(value: string | string[] | undefined): number {
  const shown = Math.ceil(Number(Array.isArray(value) ? value[0] : value) / PAGE_SIZE) * PAGE_SIZE;
  return Number.isFinite(shown) ? Math.min(MAX_SHOWN, Math.max(PAGE_SIZE, shown)) : PAGE_SIZE;
}

/** Link to the same list with one more page, or null when it can't grow. */
export function showMoreHref(href: string, shown: number): string | null {
  if (shown >= MAX_SHOWN) return null;
  return `${href}${href.includes("?") ? "&" : "?"}show=${shown + PAGE_SIZE}`;
}
