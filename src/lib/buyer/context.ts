import { cache } from "react";
import { getOrCreateOwnProfile } from "@/lib/auth/session";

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
    return (await getOrCreateOwnProfile())?.id ?? null;
  } catch {
    return null;
  }
}

export type BuyerCoordinates = { latitude: number; longitude: number };

/**
 * The signed-in buyer's saved coordinates, or null when unset. Cached per
 * render, so every caller gets the same object and cached loaders that take
 * coordinates recognise it as the same argument.
 */
export const getCurrentBuyerCoordinates = cache(async (): Promise<BuyerCoordinates | null> => {
  const profile = await getOrCreateOwnProfile().catch(() => null);
  if (profile?.latitude == null || profile.longitude == null) return null;

  const latitude = Number(profile.latitude);
  const longitude = Number(profile.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  return { latitude, longitude };
});
