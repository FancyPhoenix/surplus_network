import { auth } from "@/lib/auth/server";
import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { jsonError } from "@/lib/api/validation";

/**
 * Requires the current session to belong to an admin user.
 *
 * Resolves the Neon Auth session user id, looks up the profiles table,
 * and enforces isAdmin = true. Returns the user id and profile.
 */
export async function requireAdmin(): Promise<
  | { ok: true; userId: string; profileId: string }
  | Response
> {
  const { data: session, error } = await auth.getSession();
  if (error || !session?.user?.id) {
    return jsonError("Not authenticated.", 401);
  }

  const userId = session.user.id;

  const db = getDb();
  const profile = await db
    .select({ id: profiles.id, isAdmin: profiles.isAdmin })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  if (profile.length === 0) {
    return jsonError("Profile not found.", 404);
  }

  if (!profile[0].isAdmin) {
    return jsonError("Admin access required.", 403);
  }

  return { ok: true, userId, profileId: profile[0].id };
}
