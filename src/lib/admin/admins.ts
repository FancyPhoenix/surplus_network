import { asc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { authUsers } from "@/db/neon-auth-schema";
import { profiles } from "@/db/schema";
import { logAdminAction } from "./audit";

export type AdminListItem = {
  id: string;
  name: string;
  email: string | null;
};

/** Who is making the change; userId is null for the setup script. */
type Actor = { userId: string | null; name: string };
type Result = { ok: true; admin: AdminListItem } | { ok: false; status: number; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function listAdmins(): Promise<AdminListItem[]> {
  return getDb()
    .select({ id: profiles.id, name: profiles.displayName, email: authUsers.email })
    .from(profiles)
    .leftJoin(authUsers, eq(authUsers.id, profiles.id))
    .where(eq(profiles.isAdmin, true))
    .orderBy(asc(profiles.displayName));
}

/**
 * Makes the person with this email an admin. They need an account (they've
 * signed in at least once); if they've never opened their profile, one is
 * created for them.
 */
export async function grantAdmin(actor: Actor, rawEmail: string): Promise<Result> {
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 320) {
    return { ok: false, status: 400, message: "Enter a valid email address." };
  }

  const db = getDb();
  const [user] = await db
    .select({ id: authUsers.id, name: authUsers.name, email: authUsers.email })
    .from(authUsers)
    .where(sql`lower(${authUsers.email}) = ${email}`)
    .limit(1);
  if (!user) {
    return {
      ok: false,
      status: 404,
      message: "No account uses that email. Ask them to sign in to Surplus once, then try again.",
    };
  }

  const [existing] = await db
    .select({ isAdmin: profiles.isAdmin })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);
  if (existing?.isAdmin) {
    return { ok: false, status: 409, message: "That person is already an admin." };
  }

  const fallbackName = (user.name || email.split("@")[0]).slice(0, 160);
  const name = await db.transaction(async (tx) => {
    const [saved] = await tx
      .insert(profiles)
      .values({ id: user.id, displayName: fallbackName, isAdmin: true })
      .onConflictDoUpdate({ target: profiles.id, set: { isAdmin: true, updatedAt: new Date() } })
      .returning({ name: profiles.displayName });
    await logAdminAction(tx, {
      actor,
      action: "admin.granted",
      targetType: "admin",
      targetId: user.id,
      targetLabel: `${saved.name} (${user.email})`,
    });
    return saved.name;
  });

  return { ok: true, admin: { id: user.id, name, email: user.email } };
}

/**
 * Takes away someone's admin access. Admins can't remove themselves, which
 * also means there is always at least one admin left.
 */
export async function revokeAdmin(actor: Actor, profileId: string): Promise<Result> {
  if (profileId === actor.userId) {
    return {
      ok: false,
      status: 400,
      message: "You can't remove your own admin access. Ask another admin to do it.",
    };
  }

  const db = getDb();
  return db.transaction(async (tx) => {
    const [removed] = await tx
      .update(profiles)
      .set({ isAdmin: false, updatedAt: new Date() })
      .where(sql`${profiles.id} = ${profileId} and ${profiles.isAdmin} = true`)
      .returning({ id: profiles.id, name: profiles.displayName });
    if (!removed) return { ok: false, status: 404, message: "That person isn't an admin." } as const;

    const [user] = await tx
      .select({ email: authUsers.email })
      .from(authUsers)
      .where(eq(authUsers.id, profileId))
      .limit(1);
    await logAdminAction(tx, {
      actor,
      action: "admin.revoked",
      targetType: "admin",
      targetId: profileId,
      targetLabel: user ? `${removed.name} (${user.email})` : removed.name,
    });
    return { ok: true, admin: { id: removed.id, name: removed.name, email: user?.email ?? null } } as const;
  });
}
