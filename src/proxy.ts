import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";
import { shouldWelcome, WELCOME_PATH, WELCOMED_COOKIE, WELCOMED_MAX_AGE } from "@/lib/welcome";

const LOGIN_URL = "/sign-in";
/** Seller pages send signed-out visitors to the seller sign-in instead. */
const SELLER_LOGIN_URL = "/seller/sign-in";

// Created on the first request, not at build time (see src/lib/auth/server.ts).
let neonAuthProxy: ReturnType<typeof auth.middleware> | undefined;
const getNeonAuthProxy = () =>
  (neonAuthProxy ??= auth.middleware({
    loginUrl: LOGIN_URL,
    publicRoutes: [
      "/",
      WELCOME_PATH,
      "/sign-in",
      "/seller/sign-in",
      "/shops",
      "/food",
      "/profile/how-it-works",
      "/terms",
      // Read-only public data behind the public pages above. Routes under these
      // paths that change data (e.g. POST .../reviews) check the session themselves.
      "/api/buyer/food",
      "/api/buyer/shops",
    ],
  }));

/** Remembers that this browser has seen the introduction, so home opens directly from now on. */
function markWelcomed(response: NextResponse) {
  response.cookies.set(WELCOMED_COOKIE, "1", {
    maxAge: WELCOMED_MAX_AGE,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return response;
}

/**
 * Neon Auth runs on every request (it also refreshes session cookies). For a
 * signed-out API call it would redirect to the sign-in page, which a fetch()
 * caller can't use, so API requests get a JSON 401 instead. Pages still
 * redirect to sign-in: seller pages to the seller sign-in, so a shop owner
 * lands back on their shop rather than on the buyer flow. The page they were
 * opening goes along as ?next=…, so sign-in can return them there.
 */
export default async function proxy(request: NextRequest) {
  const { pathname: path, search: query } = request.nextUrl;
  if (
    shouldWelcome({
      pathname: path,
      search: query,
      destination: request.headers.get("sec-fetch-dest"),
      cookieNames: request.cookies.getAll().map(({ name }) => name),
    })
  ) {
    const welcome = NextResponse.redirect(new URL(WELCOME_PATH, request.url));
    welcome.headers.set("Cache-Control", "no-store");
    return markWelcomed(welcome);
  }

  const response = await getNeonAuthProxy()(request);
  if (path === WELCOME_PATH && !request.cookies.has(WELCOMED_COOKIE)) {
    return markWelcomed(response);
  }

  const isApi = request.nextUrl.pathname.startsWith("/api/");
  const location = response.headers.get("location");
  const isLoginRedirect =
    response.status >= 300 &&
    response.status < 400 &&
    location !== null &&
    new URL(location, request.url).pathname === LOGIN_URL;

  if (!isLoginRedirect) return response;

  if (!isApi) {
    const { pathname, search } = request.nextUrl;
    const login = new URL(pathname.startsWith("/seller/") ? SELLER_LOGIN_URL : LOGIN_URL, request.url);
    if (pathname !== "/") login.searchParams.set("next", pathname + search);
    const redirect = NextResponse.redirect(login, response.status);
    for (const cookie of response.headers.getSetCookie()) {
      redirect.headers.append("Set-Cookie", cookie);
    }
    return redirect;
  }

  const unauthorized = NextResponse.json(
    { error: "Not authenticated." },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
  // Keep any cookie changes Neon Auth made (e.g. clearing a stale session).
  for (const cookie of response.headers.getSetCookie()) {
    unauthorized.headers.append("Set-Cookie", cookie);
  }
  return unauthorized;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|woff2?|ttf)$).*)",
  ],
};
