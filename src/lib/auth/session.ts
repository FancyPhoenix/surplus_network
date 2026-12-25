import { cache } from "react";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { auth } from "@/lib/auth/server";

/**
 * The signed-in user and their profile row, each read at most once per page
 * render however many components ask (React `cache`). Route handlers and
 * server actions aren't renders, so there every call reads fresh data.
 */

export type SessionUser = { id: string; email: string; name: string };

/** The signed-in user, or null when signed out or the session can't be read. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  try {
    const { data: session } = await auth.getSession();
    const user = session?.user;
    return user?.id ? { id: user.id, email: user.email ?? "", name: user.name ?? "" } : null;
  } catch {
    return null;
  }
});

const profileColumns = {
  id: profiles.id,
  displayName: profiles.displayName,
  latitude: profiles.latitude,
  longitude: profiles.longitude,
  locationLabel: profiles.locationLabel,
  isAdmin: profiles.isAdmin,
};

async function readProfile(userId: string) {
  const [profile] = await getDb()
    .select(profileColumns)
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  return profile ?? null;
}

export type OwnProfile = NonNullable<Awaited<ReturnType<typeof readProfile>>>;

/** The signed-in user's profile row, or null. Never creates one. */
export const getOwnProfile = cache(async (): Promise<OwnProfile | null> => {
  const user = await getSessionUser();
  return user ? readProfile(user.id) : null;
});

/** Like getOwnProfile, but creates the row on first use so buyer actions can be saved. */
export const getOrCreateOwnProfile = cache(async (): Promise<OwnProfile | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const existing = await getOwnProfile();
  if (existing) return existing;

  const displayName = user.name.trim() || user.email.split("@")[0] || "Buyer";
  const [created] = await getDb()
    .insert(profiles)
    .values({ id: user.id, displayName })
    .onConflictDoNothing()
    .returning(profileColumns);
  // Nothing returned: another request created it first.
  return created ?? readProfile(user.id);
});
