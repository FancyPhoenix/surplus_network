import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { jsonError } from "@/lib/api/validation";
// Same initials as the buyer side, so one person shows the same avatar everywhere.
import { initialsFor } from "@/lib/buyer/profile";

export type AdminAccess =
  | { status: "signed-out" }
  | { status: "not-admin"; userId: string; name: string }
  | { status: "admin"; userId: string; name: string; email: string | null; initials: string };

/**
 * Whether the signed-in user is an admin (profiles.is_admin), read fresh from
 * the database once per request. Every admin page and API checks this itself:
 * a layout can't be relied on, because Next.js doesn't re-render layouts when
 * moving between pages.
 */
export const getAdminAccess = cache(async (): Promise<AdminAccess> => {
  const { data: session, error } = await auth.getSession();
  const user = session?.user;
  if (error || !user?.id) return { status: "signed-out" };

  const [profile] = await getDb()
    .select({ isAdmin: profiles.isAdmin, displayName: profiles.displayName })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  const name = profile?.displayName || user.name || user.email?.split("@")[0] || "Admin";
  if (!profile?.isAdmin) return { status: "not-admin", userId: user.id, name };
  return { status: "admin", userId: user.id, name, email: user.email ?? null, initials: initialsFor(name, user.email ?? "") };
});

/**
 * For admin API routes: the admin's id and name, or an error response
 * (401 signed out, 403 not an admin).
 */
export async function requireAdmin(): Promise<
  | { ok: true; userId: string; profileId: string; name: string }
  | Response
> {
  const access = await getAdminAccess();
  if (access.status === "signed-out") return jsonError("Not authenticated.", 401);
  if (access.status !== "admin") return jsonError("Admin access required.", 403);
  return { ok: true, userId: access.userId, profileId: access.userId, name: access.name };
}

/**
 * For admin pages: the admin's details, or null for someone signed in who
 * isn't an admin (show <AdminsOnly />). Signed-out visitors go to sign-in.
 */
export async function getAdminForPage() {
  const access = await getAdminAccess();
  if (access.status === "signed-out") redirect("/sign-in");
  return access.status === "admin" ? access : null;
}
