import { and, count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, profiles } from "@/db/schema";
import { auth } from "@/lib/auth/server";
import { getCurrentBuyerEmail, getCurrentBuyerId } from "./context";

/**
 * Buyer data needed by /profile and the shared settings sidebar.
 *
 * `name` maps to `profiles.display_name`. Email comes from the auth session.
 * Impact numbers are aggregated from completed orders.
 */
export type BuyerProfile = {
  id: string;
  name: string;
  email: string;
  initials: string;
  /** True when the buyer has saved their location (coordinates only, no place name). */
  hasLocation: boolean;
  mealsRescuedThisMonth: number;
  savedThisMonthKyats: number;
};

export function initialsFor(name: string, email: string): string {
  // Without a name, use only the email's local part: "htet.yee@gmail.com" -> "HY", not "HG".
  const source = name.trim() || email.trim().split("@")[0] || "";
  if (!source) return "?";
  const parts = source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2);
  return parts.map((part) => part[0]!.toUpperCase()).join("") || "?";
}

export type HeaderInfo = {
  /** Avatar initials; null when signed out. */
  initials: string | null;
  hasLocation: boolean;
};

/**
 * What the buyer header shows: avatar initials and whether a location is
 * saved. Reads the profile without creating one, since it runs on every
 * buyer page.
 */
export async function getHeaderInfo(): Promise<HeaderInfo> {
  try {
    const { data: session } = await auth.getSession();
    const user = session?.user;
    if (!user?.id) return { initials: null, hasLocation: false };

    const [profile] = await getDb()
      .select({
        displayName: profiles.displayName,
        latitude: profiles.latitude,
        longitude: profiles.longitude,
      })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    return {
      initials: initialsFor(profile?.displayName || user.name || "", user.email ?? ""),
      hasLocation: profile?.latitude != null && profile?.longitude != null,
    };
  } catch {
    return { initials: null, hasLocation: false };
  }
}

export const DISPLAY_NAME_MAX = 60;

/** Trimmed name with inner whitespace collapsed, or null when empty, too long or containing control characters. */
export function normalizeDisplayName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length === 0 || name.length > DISPLAY_NAME_MAX) return null;
  if (/[\u0000-\u001f\u007f]/.test(name)) return null;
  return name;
}

type UpdateNameResult = { ok: true; name: string } | { ok: false; message: string };

/** Changes the signed-in user's display name (shown on their profile and to their shop team). */
export async function updateDisplayName(value: unknown): Promise<UpdateNameResult> {
  const name = normalizeDisplayName(value);
  if (!name) {
    return { ok: false, message: `Enter a name between 1 and ${DISPLAY_NAME_MAX} characters.` };
  }

  // Creates the profile on first use, like every other buyer action.
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return { ok: false, message: "Sign in to change your name." };

  const updated = await getDb()
    .update(profiles)
    .set({ displayName: name, updatedAt: new Date() })
    .where(eq(profiles.id, buyerId))
    .returning({ id: profiles.id });

  return updated.length > 0 ? { ok: true, name } : { ok: false, message: "Profile not found." };
}

/** Single read boundary for the signed-in buyer's profile. */
export async function getBuyerProfile(): Promise<BuyerProfile> {
  const buyerId = await getCurrentBuyerId();
  const email = await getCurrentBuyerEmail();
  if (!buyerId) {
    return {
      id: "",
      name: "",
      email,
      initials: initialsFor("", email),
      hasLocation: false,
      mealsRescuedThisMonth: 0,
      savedThisMonthKyats: 0,
    };
  }

  const db = getDb();
  const profile = await db
    .select({
      id: profiles.id,
      displayName: profiles.displayName,
      latitude: profiles.latitude,
      longitude: profiles.longitude,
    })
    .from(profiles)
    .where(eq(profiles.id, buyerId))
    .limit(1);

  const p = profile[0];
  if (!p) {
    return {
      id: "",
      name: "",
      email,
      initials: initialsFor("", email),
      hasLocation: false,
      mealsRescuedThisMonth: 0,
      savedThisMonthKyats: 0,
    };
  }

  const name = p.displayName ?? "";
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const impact = await db
    .select({
      mealsRescued: count(),
      saved: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`.mapWith((val) => Number(val)),
    })
    .from(orders)
    .where(
      and(
        eq(orders.buyerId, buyerId),
        eq(orders.status, "completed"),
        sql`${orders.createdAt} >= ${monthStart.toISOString()}`,
      ),
    );

  return {
    id: p.id,
    name,
    email,
    initials: initialsFor(name, email),
    hasLocation: p.latitude !== null && p.longitude !== null,
    mealsRescuedThisMonth: Number(impact[0]?.mealsRescued ?? 0),
    savedThisMonthKyats: Number(impact[0]?.saved ?? 0),
  };
}
