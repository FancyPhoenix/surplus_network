/**
 * Authorization helpers for seller routes.
 *
 * These enforce role-based access through the `shop_members` join table:
 *   - owner: full CRUD on shop and listings
 *   - manager: can edit listings and shop details, cannot delete shop
 *   - staff: can read listings and edit quantity, cannot modify shop details
 *
 * Until a real auth provider is connected, `getCurrentUserId()` resolves the
 * profile associated with `getCurrentShopId()` (first shop, first profile).
 * Swap this module for session/cookie lookup when auth lands.
 */

import { getDb } from "@/db";
import { shopMembers } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { jsonError } from "@/lib/api/validation";
import { getCurrentShopId } from "./context";

export type ShopRole = "owner" | "manager" | "staff";

export const ROLE_HIERARCHY: Record<ShopRole, number> = {
  owner: 3,
  manager: 2,
  staff: 1,
};

/** Resolves the current user id from the session (placeholder until auth). */
export async function getCurrentUserId(): Promise<string | null> {
  const db = getDb();
  const shopId = await getCurrentShopId();
  if (!shopId) return null;

  const member = await db
    .select({ userId: shopMembers.userId })
    .from(shopMembers)
    .where(eq(shopMembers.shopId, shopId))
    .orderBy(shopMembers.createdAt)
    .limit(1);

  return member.length > 0 ? member[0].userId : null;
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
 * Requires the current user to have at least the given role on ANY shop they
 * are a member of. Returns the shop id and role. Used by routes that operate
 * on "the current user's shop" without a shop id in the URL.
 */
export async function requireCurrentUserShopRole(
  minimumRole: ShopRole,
): Promise<
  | { ok: true; userId: string; shopId: string; role: ShopRole }
  | Response
> {
  const userId = await getCurrentUserId();
  if (!userId) return jsonError("Not authenticated.", 401);

  const db = getDb();
  const membership = await db
    .select({
      shopId: shopMembers.shopId,
      role: shopMembers.role,
    })
    .from(shopMembers)
    .where(eq(shopMembers.userId, userId))
    .limit(1);

  if (membership.length === 0) {
    return jsonError("You are not a member of any shop.", 403);
  }

  const { shopId, role } = membership[0];
  const typedRole = role as ShopRole;

  if (ROLE_HIERARCHY[typedRole] < ROLE_HIERARCHY[minimumRole]) {
    return jsonError(
      `Requires ${minimumRole} role or higher.`,
      403,
    );
  }

  return { ok: true, userId, shopId, role: typedRole };
}

/** Requires owner role on any shop the current user belongs to. */
export async function requireCurrentUserShopOwner() {
  return requireCurrentUserShopRole("owner");
}

/** Requires manager or owner role on any shop the current user belongs to. */
export async function requireCurrentUserShopManager() {
  return requireCurrentUserShopRole("manager");
}

/** Requires staff or higher on any shop the current user belongs to. */
export async function requireCurrentUserShopStaff() {
  return requireCurrentUserShopRole("staff");
}
