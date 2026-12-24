import { createNeonAuth, type NeonAuth } from "@neon/auth/next/server";
import { DEFAULT_AUTH_SKIP_ROUTES, shouldProtectRoute } from "@neon/auth/server";
import { NextResponse, type NextRequest } from "next/server";

/** Only the auth surface used by this app; keep the fallback minimal. */
type AppAuth = Pick<NeonAuth, "getSession" | "handler" | "middleware">;
type MiddlewareConfig = Parameters<AppAuth["middleware"]>[0];

const baseUrl = process.env.NEON_AUTH_BASE_URL;
const secret = process.env.NEON_AUTH_COOKIE_SECRET;

/**
 * `createNeonAuth()` validates `cookies.secret` as soon as the module loads.
 * A missing or short secret would otherwise throw while the proxy initializes
 * and turn every route into a bare 500. Degrade to a safe stub instead:
 * public pages keep rendering, protected routes redirect to sign-in, and only
 * auth API calls fail with a clear 503.
 */
export const isAuthConfigured = Boolean(
  baseUrl && secret && secret.length >= 32,
);

function createUnconfiguredAuth(): AppAuth {
  const unavailable = () =>
    Response.json(
      { error: "Authentication is not configured on this deployment." },
      { status: 503 },
    );

  return {
    getSession: async () => ({
      data: null,
      error: new Error("Authentication is not configured"),
    }),
    handler: () => ({
      GET: unavailable,
      POST: unavailable,
      PUT: unavailable,
      DELETE: unavailable,
      PATCH: unavailable,
    }),
    middleware: (config?: MiddlewareConfig) => async (request: NextRequest) => {
      const loginUrl = config?.loginUrl ?? "/sign-in";
      const skipRoutes = [
        ...DEFAULT_AUTH_SKIP_ROUTES,
        ...(config?.publicRoutes ?? []),
      ];
      if (shouldProtectRoute(request.nextUrl.pathname, skipRoutes)) {
        return NextResponse.redirect(new URL(loginUrl, request.url));
      }
      return NextResponse.next();
    },
  } as unknown as AppAuth;
}

function resolveAuth(): AppAuth {
  if (!isAuthConfigured) {
    console.error(
      "[auth] NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET (>= 32 characters) " +
        "are required; authentication is disabled for this deployment.",
    );
    return createUnconfiguredAuth();
  }

  try {
    return createNeonAuth({
      baseUrl: baseUrl!,
      cookies: { secret: secret! },
    });
  } catch (error) {
    console.error("[auth] Failed to initialize Neon Auth; authentication is disabled.", error);
    return createUnconfiguredAuth();
  }
}

export const auth: AppAuth = resolveAuth();
