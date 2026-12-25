/**
 * First visits. Someone opening the home page for the first time is shown the
 * introduction at /welcome once; a cookie remembers it, so later visits go
 * straight to food.
 */
export const WELCOME_PATH = "/welcome";
export const WELCOMED_COOKIE = "sn_welcomed";
export const WELCOMED_MAX_AGE = 60 * 60 * 24 * 365;

type Visit = {
  pathname: string;
  search: string;
  /** Sec-Fetch-Dest: "document" when the browser opens a page, not for in-app navigation. */
  destination: string | null;
  cookieNames: string[];
};

export function shouldWelcome({ pathname, search, destination, cookieNames }: Visit): boolean {
  return (
    pathname === "/" &&
    // A search or tab in the address means they were sent to something specific.
    search === "" &&
    destination === "document" &&
    !cookieNames.includes(WELCOMED_COOKIE) &&
    // Only a hint that they have signed in before; it grants nothing.
    !cookieNames.some((name) => name.endsWith("neon-auth.session_token"))
  );
}
