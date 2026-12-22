import { getDb } from "@/db";
import { listings, shops, shopMembers } from "@/db/schema";
import { and, eq } from "drizzle-orm";

/**
 * Shop context for seller operations.
 *
 * Until authentication is wired up, `getCurrentShopId()` resolves the first
 * shop (placeholder behavior). Once auth exists, this module is the single
 * place to swap in a session lookup.
 *
 * Ownership is enforced through the `shop_members` join table: a user owns a
 * shop when a `shop_members` row links their user id to the shop id with the
 * "owner" role.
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

/** True when the shop id belongs to the current shop context. */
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

/**
 * Returns the shop ids that the given user is a member of, keyed by role.
 * Used for ownership enforcement once auth populates the user id.
 */
export async function getUserShopIds(userId: string): Promise<{
  owner: string[];
  member: string[];
}> {
  const db = getDb();
  const rows = await db
    .select({
      shopId: shopMembers.shopId,
      role: shopMembers.role,
    })
    .from(shopMembers)
    .where(eq(shopMembers.userId, userId));

  const owner: string[] = [];
  const member: string[] = [];

  for (const row of rows) {
    if (row.role === "owner") owner.push(row.shopId);
    else member.push(row.shopId);
  }

  return { owner, member };
}

/**
 * True when the given user is an owner of the given shop.
 */
export async function isShopOwner(userId: string, shopId: string): Promise<boolean> {
  const { owner } = await getUserShopIds(userId);
  return owner.includes(shopId);
}
