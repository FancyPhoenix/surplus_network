import { and, count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, profiles } from "@/db/schema";
import { auth } from "@/lib/auth/server";
import { getCurrentBuyerEmail, getCurrentBuyerId } from "./context";

/**
 * Buyer data needed by /profile and the shared settings sidebar.
 *
 * `name` maps to `profiles.display_name`. Email comes from the auth session.
 * Impact numbers are aggregated from completed orders.
 */
export type BuyerProfile = {
  id: string;
  name: string;
  email: string;
  initials: string;
  mealsRescuedThisMonth: number;
  savedThisMonthKyats: number;
};

export function initialsFor(name: string, email: string): string {
  const source = name.trim() || email.trim();
  if (!source) return "?";
  const parts = source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2);
  return parts.map((part) => part[0]!.toUpperCase()).join("") || "?";
}

/**
 * Initials for the header avatar, or null when signed out. Reads the profile
 * name (falling back to the login email) without creating a profile, since it
 * runs on every buyer page.
 */
export async function getHeaderInitials(): Promise<string | null> {
  try {
    const { data: session } = await auth.getSession();
    const user = session?.user;
    if (!user?.id) return null;

    const [profile] = await getDb()
      .select({ displayName: profiles.displayName })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    return initialsFor(profile?.displayName || user.name || "", user.email ?? "");
  } catch {
    return null;
  }
}

/** Single read boundary for the signed-in buyer's profile. */
export async function getBuyerProfile(): Promise<BuyerProfile> {
  const buyerId = await getCurrentBuyerId();
  const email = await getCurrentBuyerEmail();
  if (!buyerId) {
    return {
      id: "",
      name: "",
      email,
      initials: initialsFor("", email),
      mealsRescuedThisMonth: 0,
      savedThisMonthKyats: 0,
    };
  }

  const db = getDb();
  const profile = await db
    .select({ id: profiles.id, displayName: profiles.displayName })
    .from(profiles)
    .where(eq(profiles.id, buyerId))
    .limit(1);

  const p = profile[0];
  if (!p) {
    return {
      id: "",
      name: "",
      email,
      initials: initialsFor("", email),
      mealsRescuedThisMonth: 0,
      savedThisMonthKyats: 0,
    };
  }

  const name = p.displayName ?? "";
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const impact = await db
    .select({
      mealsRescued: count(),
      saved: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`.mapWith((val) => Number(val)),
    })
    .from(orders)
    .where(
      and(
        eq(orders.buyerId, buyerId),
        eq(orders.status, "completed"),
        sql`${orders.createdAt} >= ${monthStart.toISOString()}`,
      ),
    );

  return {
    id: p.id,
    name,
    email,
    initials: initialsFor(name, email),
    mealsRescuedThisMonth: Number(impact[0]?.mealsRescued ?? 0),
    savedThisMonthKyats: Number(impact[0]?.saved ?? 0),
  };
}
