import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";

const LOGIN_URL = "/sign-in";
/** Seller pages send signed-out visitors to the seller sign-in instead. */
const SELLER_LOGIN_URL = "/seller/sign-in";

const neonAuthProxy = auth.middleware({
  loginUrl: LOGIN_URL,
  publicRoutes: [
    "/",
    "/sign-in",
    "/seller/sign-in",
    "/shops",
    "/food",
    "/profile/how-it-works",
    // Read-only public data behind the public pages above. Routes under these
    // paths that change data (e.g. POST .../reviews) check the session themselves.
    "/api/buyer/food",
    "/api/buyer/shops",
  ],
});

/**
 * Neon Auth runs on every request (it also refreshes session cookies). For a
 * signed-out API call it would redirect to the sign-in page, which a fetch()
 * caller can't use, so API requests get a JSON 401 instead. Pages still
 * redirect to sign-in: seller pages to the seller sign-in, so a shop owner
 * lands back on their shop rather than on the buyer flow.
 */
export default async function proxy(request: NextRequest) {
  const response = await neonAuthProxy(request);

  const isApi = request.nextUrl.pathname.startsWith("/api/");
  const location = response.headers.get("location");
  const isLoginRedirect =
    response.status >= 300 &&
    response.status < 400 &&
    location !== null &&
    new URL(location, request.url).pathname === LOGIN_URL;

  if (!isLoginRedirect) return response;

  if (!isApi) {
    if (!request.nextUrl.pathname.startsWith("/seller/")) return response;
    const sellerLogin = NextResponse.redirect(new URL(SELLER_LOGIN_URL, request.url), response.status);
    for (const cookie of response.headers.getSetCookie()) {
      sellerLogin.headers.append("Set-Cookie", cookie);
    }
    return sellerLogin;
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
