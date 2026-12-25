import { and, count, eq, isNull, sql } from "drizzle-orm";
import { after } from "next/server";
import { cache } from "react";
import { getDb } from "@/db";
import { orders, profiles } from "@/db/schema";
import { getOrCreateOwnProfile, getOwnProfile, getSessionUser, type OwnProfile } from "@/lib/auth/session";
import { getCurrentBuyerId } from "./context";
import { reverseGeocodeLabel } from "./location-label";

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
  /** True when the buyer has saved their location coordinates. */
  hasLocation: boolean;
  locationLabel: string | null;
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

/**
 * Looks up the area name for a saved location after the page has been sent, so
 * a slow OpenStreetMap never delays it; the next page shows the name. Cached
 * per render, so the header and the page don't both look it up.
 */
const findLabelLater = cache((profile: OwnProfile) => {
  const { id, latitude, longitude } = profile;
  if (latitude === null || longitude === null) return;
  after(async () => {
    try {
      const locationLabel = await reverseGeocodeLabel(Number(latitude), Number(longitude));
      if (!locationLabel) return;
      await getDb()
        .update(profiles)
        .set({ locationLabel })
        // Only if the buyer hasn't moved in the meantime.
        .where(
          and(
            eq(profiles.id, id),
            eq(profiles.latitude, latitude),
            eq(profiles.longitude, longitude),
            isNull(profiles.locationLabel),
          ),
        );
    } catch (error) {
      console.error("Saving the location label failed", error);
    }
  });
});

/** Whether a location is saved, and its area name once known. */
function locationOf(profile: OwnProfile | null) {
  const hasLocation = profile?.latitude != null && profile.longitude != null;
  if (profile && hasLocation && !profile.locationLabel) findLabelLater(profile);
  return { hasLocation, locationLabel: profile?.locationLabel ?? null };
}

export type HeaderInfo = {
  /** Avatar initials; null when signed out. */
  initials: string | null;
  hasLocation: boolean;
  locationLabel: string | null;
};

/**
 * What the buyer header shows: avatar initials and whether a location is
 * saved. Reads the profile without creating one, since it runs on every
 * buyer page. Cached per request, so the header and the page share one read.
 */
export const getHeaderInfo = cache(async function getHeaderInfo(): Promise<HeaderInfo> {
  try {
    const user = await getSessionUser();
    if (!user) return { initials: null, hasLocation: false, locationLabel: null };

    const profile = await getOwnProfile();
    return {
      initials: initialsFor(profile?.displayName || user.name, user.email),
      ...locationOf(profile),
    };
  } catch {
    return { initials: null, hasLocation: false, locationLabel: null };
  }
});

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

/** Single read boundary for the signed-in buyer's profile. Cached per render. */
export const getBuyerProfile = cache(async function getBuyerProfile(): Promise<BuyerProfile> {
  const email = (await getSessionUser())?.email ?? "";
  const profile = await getOrCreateOwnProfile().catch(() => null);
  if (!profile) {
    return {
      id: "",
      name: "",
      email,
      initials: initialsFor("", email),
      hasLocation: false,
      locationLabel: null,
      mealsRescuedThisMonth: 0,
      savedThisMonthKyats: 0,
    };
  }

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [impact] = await getDb()
    .select({
      mealsRescued: count(),
      saved: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`.mapWith((val) => Number(val)),
    })
    .from(orders)
    .where(
      and(
        eq(orders.buyerId, profile.id),
        eq(orders.status, "completed"),
        sql`${orders.createdAt} >= ${monthStart.toISOString()}`,
      ),
    );

  return {
    id: profile.id,
    name: profile.displayName,
    email,
    initials: initialsFor(profile.displayName, email),
    ...locationOf(profile),
    mealsRescuedThisMonth: Number(impact?.mealsRescued ?? 0),
    savedThisMonthKyats: Number(impact?.saved ?? 0),
  };
});
