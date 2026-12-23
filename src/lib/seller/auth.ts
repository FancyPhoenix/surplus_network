/**
 * Authorization helpers for seller routes.
 *
 * These enforce role-based access through the `shop_members` join table:
 *   - owner: full CRUD on shop and listings
 *   - manager: can edit listings and shop details, cannot delete shop
 *   - staff: can read listings and edit quantity, cannot modify shop details
 *
 * The current user id resolves from the Neon Auth session via
 * `getCurrentUserId()` in `context.ts`.
 */

import { getDb } from "@/db";
import { shopMembers } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { jsonError } from "@/lib/api/validation";
import {
  getCurrentShopMembership,
  getCurrentUserId as getSessionUserId,
  ROLE_HIERARCHY,
  type ShopRole,
} from "./context";

export { ROLE_HIERARCHY, type ShopRole };

/** Resolves the current user id from the Neon Auth session. */
export async function getCurrentUserId(): Promise<string | null> {
  return getSessionUserId();
}

/** Returns the role of the given user for the given shop, or null. */
export async function getUserRole(
  userId: string,
  shopId: string,
): Promise<ShopRole | null> {
  const db = getDb();
  const row = await db
    .select({ role: shopMembers.role })
    .from(shopMembers)
    .where(and(eq(shopMembers.userId, userId), eq(shopMembers.shopId, shopId)))
    .limit(1);

  if (row.length === 0) return null;
  return row[0].role as ShopRole;
}

/** Requires the current user to have at least the given role on the shop. */
export async function requireShopRole(
  shopId: string,
  minimumRole: ShopRole,
): Promise<{ ok: true; userId: string; role: ShopRole } | Response> {
  const userId = await getCurrentUserId();
  if (!userId) return jsonError("Not authenticated.", 401);

  const role = await getUserRole(userId, shopId);
  if (!role) return jsonError("You are not a member of this shop.", 403);

  if (ROLE_HIERARCHY[role] < ROLE_HIERARCHY[minimumRole]) {
    return jsonError(
      `Requires ${minimumRole} role or higher.`,
      403,
    );
  }

  return { ok: true, userId, role };
}

/** Requires owner role on the shop. */
export async function requireShopOwner(shopId: string) {
  return requireShopRole(shopId, "owner");
}

/** Requires manager or owner role on the shop. */
export async function requireShopManager(shopId: string) {
  return requireShopRole(shopId, "manager");
}

/** Requires staff or higher on the shop. */
export async function requireShopStaff(shopId: string) {
  return requireShopRole(shopId, "staff");
}

/**
 * Requires the current user to have at least the given role in THEIR shop: the
 * one where they hold their highest role. The role is checked in that same shop,
 * so owning a different shop never counts. Returns the shop id and role. Used
 * by routes that operate on "the current user's shop" without a shop id in
 * the URL.
 */
export async function requireCurrentUserShopRole(
  minimumRole: ShopRole,
): Promise<
  | { ok: true; userId: string; shopId: string; role: ShopRole }
  | Response
> {
  const userId = await getCurrentUserId();
  if (!userId) return jsonError("Not authenticated.", 401);

  // Same shop and role the seller pages use (highest role wins), so the
  // role checked below is the user's role in the shop being changed.
  const membership = await getCurrentShopMembership();
  if (!membership) {
    return jsonError("You are not a member of any shop.", 403);
  }

  const { shopId, role } = membership;
  const typedRole = role as ShopRole;

  if (ROLE_HIERARCHY[typedRole] < ROLE_HIERARCHY[minimumRole]) {
    return jsonError(
      `Requires ${minimumRole} role or higher.`,
      403,
    );
  }

  return { ok: true, userId, shopId, role: typedRole };
}

/** Requires owner role in the current user's shop (the one where they hold their highest role). */
export async function requireCurrentUserShopOwner() {
  return requireCurrentUserShopRole("owner");
}

/** Requires manager or owner role in the current user's shop (the one where they hold their highest role). */
export async function requireCurrentUserShopManager() {
  return requireCurrentUserShopRole("manager");
}

/** Requires staff or higher in the current user's shop. */
export async function requireCurrentUserShopStaff() {
  return requireCurrentUserShopRole("staff");
}
