import { createNeonAuth, type NeonAuth } from "@neon/auth/next/server";
import { DEFAULT_AUTH_SKIP_ROUTES, shouldProtectRoute } from "@neon/auth/server";
import { NextResponse, type NextRequest } from "next/server";

type NeonAuth = ReturnType<typeof createNeonAuth>;

let instance: NeonAuth | undefined;

/**
 * Neon Auth, created on first use rather than when this file loads.
 * `next build` loads every route to collect its settings, and CI builds without
 * secrets; creating it eagerly made the build fail with "Missing required
 * config: cookies.secret". At runtime a missing variable still fails loudly.
 */
function getAuth(): NeonAuth {
  if (!instance) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    if (!baseUrl || !secret) {
      throw new Error("NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET must be set.");
    }
    instance = createNeonAuth({ baseUrl, cookies: { secret } });
  }
  return instance;
}

export const auth: NeonAuth = new Proxy({} as NeonAuth, {
  get(_target, property) {
    const real = getAuth();
    const value = Reflect.get(real, property, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
