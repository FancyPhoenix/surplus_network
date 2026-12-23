/**
 * Where to send someone after they sign in: the page they were trying to open,
 * passed as ?next=/admin/reports. Only paths inside this app are allowed, so a
 * crafted link can't bounce people to another site after signing in.
 * Returns null for anything unsafe or pointless (then use the usual default).
 */
export function safeReturnPath(value: string | null | undefined): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 512) return null;
  // Must be a path on this site: "/x", never "//evil.com", "/\evil.com" or "https://…".
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  if (/[\u0000-\u001f\u007f]/.test(value)) return null;

  let url: URL;
  try {
    url = new URL(value, "https://app.invalid");
  } catch {
    return null;
  }
  if (url.origin !== "https://app.invalid") return null;

  // Going "back" to a sign-in page or an API endpoint makes no sense.
  const path = url.pathname;
  if (path === "/sign-in" || path === "/seller/sign-in" || path.startsWith("/api/")) return null;

  return path + url.search + url.hash;
}
