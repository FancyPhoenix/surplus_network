import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/server";

/**
 * Buyer context.
 *
 * Resolves the signed-in user's buyer profile from the Neon Auth session.
 * There is deliberately no anonymous fallback: buyer actions (saving shops,
 * reviews, location, reports) must always be attributable to a real account.
 * Returns `null` when the caller is signed out or has no profile yet.
 */
export async function getCurrentBuyerId(): Promise<string | null> {
  try {
    const { data: session } = await auth.getSession();
    const user = session?.user;
    if (!user?.id) return null;

    const db = getDb();
    const found = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);
    if (found[0]) return found[0].id;

    // Ensure a profile exists for the signed-in user so buyer actions can persist.
    const displayName =
      (user.name && user.name.trim()) ||
      (user.email ? user.email.split("@")[0] : "Buyer");
    const created = await db
      .insert(profiles)
      .values({ id: user.id, displayName })
      .onConflictDoNothing()
      .returning({ id: profiles.id });
    if (created[0]) return created[0].id;

    const after = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);
    return after[0]?.id ?? null;
  } catch {
    return null;
  }
}

/** Returns the signed-in buyer's email from the auth session, if available. */
export async function getCurrentBuyerEmail(): Promise<string> {
  try {
    const { data: session } = await auth.getSession();
    return session?.user?.email ?? "";
  } catch {
    return "";
  }
}

export type BuyerCoordinates = { latitude: number; longitude: number };

/** Returns the signed-in buyer's saved coordinates, or null when unset. */
export async function getCurrentBuyerCoordinates(): Promise<BuyerCoordinates | null> {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return null;

  const db = getDb();
  const found = await db
    .select({ latitude: profiles.latitude, longitude: profiles.longitude })
    .from(profiles)
    .where(eq(profiles.id, buyerId))
    .limit(1);

  const row = found[0];
  if (!row?.latitude || !row?.longitude) return null;

  const latitude = Number(row.latitude);
  const longitude = Number(row.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  return { latitude, longitude };
}