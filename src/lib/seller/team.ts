/**
 * Shop team management: members, invitations, roles.
 *
 * Roles (see `ROLE_HIERARCHY` in ./context):
 *   - owner:   everything, including the team. One per shop (the registrant).
 *   - manager: edits listings and shop details; cannot delete the shop or
 *              manage the team.
 *   - staff:   views listings, updates quantity, marks sold out.
 *
 * A user belongs to at most one shop: the seller pages act on "your shop", so
 * accepting an invite is refused while the user is already in a shop.
 *
 * Every function here resolves the signed-in user itself and checks their role
 * in the shop being changed. Callers (API routes, server actions) only map
 * the result to a response.
 */

import { and, asc, eq, gt, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { authUsers } from "@/db/neon-auth-schema";
import { profiles, shopInvites, shopMembers, shops } from "@/db/schema";
import { isUuid } from "@/lib/api/validation";
import { auth } from "@/lib/auth/server";
import {
  getCurrentShopMembership,
  ROLE_HIERARCHY,
  type ShopRole,
} from "./context";

export type InviteRole = Exclude<ShopRole, "owner">;

export const INVITE_ROLES: readonly InviteRole[] = ["manager", "staff"];
const INVITE_TTL_DAYS = 7;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX = 254;

export function isInviteRole(value: unknown): value is InviteRole {
  return value === "manager" || value === "staff";
}

/** Lower-cased, trimmed email, or null when invalid. */
export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= EMAIL_MAX && EMAIL_PATTERN.test(email) ? email : null;
}

/** Result of a team operation. `status` is the HTTP status for API routes. */
export type TeamResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { value: T }))
  | { ok: false; status: number; message: string };

function fail(status: number, message: string): { ok: false; status: number; message: string } {
  return { ok: false, status, message };
}

type SessionUser = {
  id: string;
  email: string;
  emailVerified: boolean;
  name: string;
};

async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const { data: session } = await auth.getSession();
    const user = session?.user;
    if (!user?.id) return null;
    return {
      id: user.id,
      email: (user.email ?? "").toLowerCase(),
      emailVerified: Boolean(user.emailVerified),
      name: user.name ?? "",
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

export type TeamMember = {
  userId: string;
  displayName: string;
  email: string;
  role: ShopRole;
  isYou: boolean;
};

export type PendingInvite = {
  id: string;
  email: string;
  role: InviteRole;
  expiresAt: string;
  expired: boolean;
};

export type ShopTeam = {
  shopId: string;
  shopName: string;
  yourRole: ShopRole;
  canManage: boolean;
  members: TeamMember[];
  invites: PendingInvite[];
};

/** The current user's shop team. Any member may view it. */
export async function getMyShopTeam(): Promise<TeamResult<ShopTeam>> {
  const user = await getSessionUser();
  if (!user) return fail(401, "Not authenticated.");

  const membership = await getCurrentShopMembership();
  if (!membership) return fail(403, "You are not a member of any shop.");

  const db = getDb();
  const [shop] = await db
    .select({ name: shops.name })
    .from(shops)
    .where(eq(shops.id, membership.shopId))
    .limit(1);
  if (!shop) return fail(404, "Shop not found.");

  const memberRows = await db
    .select({
      userId: shopMembers.userId,
      role: shopMembers.role,
      displayName: profiles.displayName,
      email: authUsers.email,
    })
    .from(shopMembers)
    .innerJoin(profiles, eq(profiles.id, shopMembers.userId))
    .leftJoin(authUsers, eq(authUsers.id, shopMembers.userId))
    .where(eq(shopMembers.shopId, membership.shopId))
    .orderBy(asc(shopMembers.createdAt));

  const members: TeamMember[] = memberRows
    .map((m) => ({
      userId: m.userId,
      displayName: m.displayName,
      email: m.email ?? "",
      role: m.role as ShopRole,
      isYou: m.userId === user.id,
    }))
    .sort((a, b) => ROLE_HIERARCHY[b.role] - ROLE_HIERARCHY[a.role]);

  const canManage = membership.role === "owner";

  // Only the owner sees pending invites (they contain other people's emails).
  let invites: PendingInvite[] = [];
  if (canManage) {
    const now = new Date();
    const inviteRows = await db
      .select({
        id: shopInvites.id,
        email: shopInvites.email,
        role: shopInvites.role,
        expiresAt: shopInvites.expiresAt,
      })
      .from(shopInvites)
      .where(eq(shopInvites.shopId, membership.shopId))
      .orderBy(asc(shopInvites.createdAt));
    invites = inviteRows.map((i) => ({
      id: i.id,
      email: i.email,
      role: i.role as InviteRole,
      expiresAt: i.expiresAt.toISOString(),
      expired: i.expiresAt <= now,
    }));
  }

  return {
    ok: true,
    value: {
      shopId: membership.shopId,
      shopName: shop.name,
      yourRole: membership.role,
      canManage,
      members,
      invites,
    },
  };
}

// ---------------------------------------------------------------------------
// Owner actions
// ---------------------------------------------------------------------------

async function requireOwner(): Promise<
  { ok: true; user: SessionUser; shopId: string } | { ok: false; status: number; message: string }
> {
  const user = await getSessionUser();
  if (!user) return fail(401, "Not authenticated.");
  const membership = await getCurrentShopMembership();
  if (!membership) return fail(403, "You are not a member of any shop.");
  if (membership.role !== "owner") {
    return fail(403, "Only the shop owner can manage the team.");
  }
  return { ok: true, user, shopId: membership.shopId };
}

/**
 * Invites `email` to the owner's shop as `role`. Re-inviting the same email
 * updates the role and restarts the expiry.
 */
export async function inviteMember(
  emailInput: unknown,
  roleInput: unknown,
): Promise<TeamResult<{ id: string; email: string; role: InviteRole }>> {
  const email = normalizeEmail(emailInput);
  if (!email) return fail(400, "Enter a valid email address.");
  if (!isInviteRole(roleInput)) return fail(400, "Role must be 'manager' or 'staff'.");
  const role = roleInput;

  const owner = await requireOwner();
  if (!owner.ok) return owner;

  if (email === owner.user.email) {
    return fail(400, "You are already the owner of this shop.");
  }

  const db = getDb();

  // Refuse when that email already belongs to a member of this shop.
  const existingMember = await db
    .select({ userId: shopMembers.userId })
    .from(shopMembers)
    .innerJoin(authUsers, eq(authUsers.id, shopMembers.userId))
    .where(and(eq(shopMembers.shopId, owner.shopId), eq(authUsers.email, email)))
    .limit(1);
  if (existingMember.length > 0) {
    return fail(409, "This person is already on your team.");
  }

  const expiresAt = new Date(Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);
  const [invite] = await db
    .insert(shopInvites)
    .values({ shopId: owner.shopId, email, role, invitedBy: owner.user.id, expiresAt })
    .onConflictDoUpdate({
      target: [shopInvites.shopId, shopInvites.email],
      set: { role, invitedBy: owner.user.id, expiresAt, updatedAt: new Date() },
    })
    .returning({ id: shopInvites.id });

  if (!invite) return fail(500, "Failed to create the invite.");
  return { ok: true, value: { id: invite.id, email, role } };
}

/** Cancels a pending invite of the owner's shop. */
export async function revokeInvite(inviteId: unknown): Promise<TeamResult> {
  if (!isUuid(inviteId)) return fail(400, "Invalid invite id.");
  const owner = await requireOwner();
  if (!owner.ok) return owner;

  const deleted = await getDb()
    .delete(shopInvites)
    .where(and(eq(shopInvites.id, inviteId), eq(shopInvites.shopId, owner.shopId)))
    .returning({ id: shopInvites.id });

  return deleted.length > 0 ? { ok: true } : fail(404, "Invite not found.");
}

/** Changes a non-owner member's role in the owner's shop. */
export async function changeMemberRole(
  userId: unknown,
  roleInput: unknown,
): Promise<TeamResult> {
  if (!isUuid(userId)) return fail(400, "Invalid member id.");
  if (!isInviteRole(roleInput)) return fail(400, "Role must be 'manager' or 'staff'.");

  const owner = await requireOwner();
  if (!owner.ok) return owner;
  if (userId === owner.user.id) return fail(400, "You can't change your own role.");

  const updated = await getDb()
    .update(shopMembers)
    .set({ role: roleInput, updatedAt: new Date() })
    .where(
      and(
        eq(shopMembers.shopId, owner.shopId),
        eq(shopMembers.userId, userId),
        // Never demote another owner through this path.
        ne(shopMembers.role, "owner"),
      ),
    )
    .returning({ userId: shopMembers.userId });

  return updated.length > 0 ? { ok: true } : fail(404, "Member not found.");
}

/**
 * Removes a member from the current user's shop. The owner may remove any
 * manager or staff member; anyone except the owner may remove themselves
 * (leave the shop).
 */
export async function removeMember(userId: unknown): Promise<TeamResult> {
  if (!isUuid(userId)) return fail(400, "Invalid member id.");

  const user = await getSessionUser();
  if (!user) return fail(401, "Not authenticated.");
  const membership = await getCurrentShopMembership();
  if (!membership) return fail(403, "You are not a member of any shop.");

  const leaving = userId === user.id;
  if (leaving && membership.role === "owner") {
    return fail(400, "The owner can't leave the shop.");
  }
  if (!leaving && membership.role !== "owner") {
    return fail(403, "Only the shop owner can remove team members.");
  }

  const deleted = await getDb()
    .delete(shopMembers)
    .where(
      and(
        eq(shopMembers.shopId, membership.shopId),
        eq(shopMembers.userId, userId),
        // The owner row is never removed here.
        ne(shopMembers.role, "owner"),
      ),
    )
    .returning({ userId: shopMembers.userId });

  return deleted.length > 0 ? { ok: true } : fail(404, "Member not found.");
}

// ---------------------------------------------------------------------------
// Invitee actions
// ---------------------------------------------------------------------------

export type MyInvite = {
  id: string;
  shopName: string;
  role: InviteRole;
  expiresAt: string;
};

/** Unexpired invites addressed to the signed-in user's verified email. */
export async function getMyInvites(): Promise<TeamResult<MyInvite[]>> {
  const user = await getSessionUser();
  if (!user) return fail(401, "Not authenticated.");
  if (!user.email || !user.emailVerified) return { ok: true, value: [] };

  const rows = await getDb()
    .select({
      id: shopInvites.id,
      shopName: shops.name,
      role: shopInvites.role,
      expiresAt: shopInvites.expiresAt,
    })
    .from(shopInvites)
    .innerJoin(shops, eq(shops.id, shopInvites.shopId))
    .where(and(eq(shopInvites.email, user.email), gt(shopInvites.expiresAt, new Date())))
    .orderBy(asc(shopInvites.createdAt));

  return {
    ok: true,
    value: rows.map((r) => ({
      id: r.id,
      shopName: r.shopName,
      role: r.role as InviteRole,
      expiresAt: r.expiresAt.toISOString(),
    })),
  };
}

/** Joins the shop named in the invite. */
export async function acceptInvite(inviteId: unknown): Promise<TeamResult<{ shopId: string }>> {
  if (!isUuid(inviteId)) return fail(400, "Invalid invite id.");

  const user = await getSessionUser();
  if (!user) return fail(401, "Not authenticated.");
  if (!user.email || !user.emailVerified) {
    return fail(403, "Verify your email address before accepting an invite.");
  }

  const db = getDb();
  return db.transaction(async (tx) => {
    const [invite] = await tx
      .select({
        shopId: shopInvites.shopId,
        role: shopInvites.role,
        expiresAt: shopInvites.expiresAt,
      })
      .from(shopInvites)
      .where(and(eq(shopInvites.id, inviteId), eq(shopInvites.email, user.email)))
      .limit(1)
      .for("update");

    if (!invite) return fail(404, "Invite not found.");
    if (invite.expiresAt <= new Date()) {
      return fail(410, "This invite has expired. Ask the shop owner to invite you again.");
    }

    const existing = await tx
      .select({ shopId: shopMembers.shopId })
      .from(shopMembers)
      .where(eq(shopMembers.userId, user.id))
      .limit(1);
    if (existing.length > 0) {
      return fail(
        409,
        existing[0].shopId === invite.shopId
          ? "You are already on this shop's team."
          : "You already belong to a shop. Leave it before joining another.",
      );
    }

    // The profile id must equal the auth user id (see registerShop).
    const displayName = user.name.trim() || user.email.split("@")[0] || "Team member";
    await tx.insert(profiles).values({ id: user.id, displayName }).onConflictDoNothing();

    await tx.insert(shopMembers).values({
      shopId: invite.shopId,
      userId: user.id,
      role: invite.role,
    });
    await tx.delete(shopInvites).where(eq(shopInvites.id, inviteId));

    return { ok: true as const, value: { shopId: invite.shopId } };
  });
}

/** Turns down an invite addressed to the signed-in user. */
export async function declineInvite(inviteId: unknown): Promise<TeamResult> {
  if (!isUuid(inviteId)) return fail(400, "Invalid invite id.");
  const user = await getSessionUser();
  if (!user) return fail(401, "Not authenticated.");
  if (!user.email) return fail(404, "Invite not found.");

  const deleted = await getDb()
    .delete(shopInvites)
    .where(and(eq(shopInvites.id, inviteId), eq(shopInvites.email, user.email)))
    .returning({ id: shopInvites.id });

  return deleted.length > 0 ? { ok: true } : fail(404, "Invite not found.");
}
