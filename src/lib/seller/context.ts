import { getDb } from "@/db";
import { listings, shops } from "@/db/schema";
import { and, eq } from "drizzle-orm";

/**
 * Placeholder shop context until authentication is wired up.
 *
 * Every seller page/action resolves the signed-in shop through this function,
 * so swapping in a session lookup later only changes this module.
 */
export async function getCurrentShopId(): Promise<string | null> {
  const db = getDb();
  const found = await db
    .select({ id: shops.id })
    .from(shops)
    .orderBy(shops.createdAt)
    .limit(1);

  return found[0]?.id ?? null;
}

/** True when the shop id belongs to the signed-in seller. */
export async function isCurrentShop(shopId: string): Promise<boolean> {
  const currentShopId = await getCurrentShopId();
  return currentShopId !== null && currentShopId === shopId;
}

/** True when the listing belongs to the signed-in seller's shop. */
export async function isCurrentShopListing(listingId: string): Promise<boolean> {
  const currentShopId = await getCurrentShopId();
  if (!currentShopId) return false;

  const db = getDb();
  const found = await db
    .select({ id: listings.id })
    .from(listings)
    .where(
      and(eq(listings.id, listingId), eq(listings.shopId, currentShopId)),
    )
    .limit(1);

  return found.length > 0;
}
