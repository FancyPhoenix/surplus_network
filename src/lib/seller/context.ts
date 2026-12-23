import { getDb } from "@/db";
import { listings, shopMembers } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth/server";

/**
 * Shop context for seller operations.
 *
 * Resolves the current user's shop from the Neon Auth session: the session
 * user id maps to `profiles.id`, and `shop_members` links that user to their
 * shop(s). A user who is not a member of any shop gets `null`.
 *
 * Ownership is enforced through the `shop_members` join table: a user owns a
 * shop when a `shop_members` row links their user id to the shop id with the
 * "owner" role.
 */

export async function getCurrentUserId(): Promise<string | null> {
  try {
    const { data: session } = await auth.getSession();
    if (session?.user?.id) return session.user.id;
  } catch {
    // fall through
  }
  return null;
}

export type ShopRole = "owner" | "manager" | "staff";

export const ROLE_HIERARCHY: Record<ShopRole, number> = {
  owner: 3,
  manager: 2,
  staff: 1,
};

/**
 * The current user's shop and their role in that shop. When the user belongs
 * to several shops, the membership with the highest role wins (an owned shop
 * before a managed one, before a staffed one).
 */
export async function getCurrentShopMembership(): Promise<
  { shopId: string; role: ShopRole } | null
> {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const db = getDb();
  const memberships = await db
    .select({ shopId: shopMembers.shopId, role: shopMembers.role })
    .from(shopMembers)
    .where(eq(shopMembers.userId, userId));

  if (memberships.length === 0) return null;

  const best = memberships.reduce((a, b) =>
    ROLE_HIERARCHY[b.role as ShopRole] > ROLE_HIERARCHY[a.role as ShopRole] ? b : a,
  );
  return { shopId: best.shopId, role: best.role as ShopRole };
}

/**
 * The current user's shop id, for reading. Any member (staff or higher) gets
 * it. Use `getCurrentShopIdForRole()` before changing anything.
 */
export async function getCurrentShopId(): Promise<string | null> {
  const membership = await getCurrentShopMembership();
  return membership?.shopId ?? null;
}

/**
 * The current user's shop id, only if their role in THAT shop is at least
 * `minimumRole`. Owning another shop does not count.
 */
export async function getCurrentShopIdForRole(
  minimumRole: ShopRole,
): Promise<string | null> {
  const membership = await getCurrentShopMembership();
  if (!membership) return null;
  return ROLE_HIERARCHY[membership.role] >= ROLE_HIERARCHY[minimumRole]
    ? membership.shopId
    : null;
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
