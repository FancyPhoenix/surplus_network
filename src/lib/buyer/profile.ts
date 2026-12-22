import { getDb } from "@/db";
import { profiles, orders } from "@/db/schema";
import { eq, and, sql, count } from "drizzle-orm";
import { getCurrentBuyerId } from "./context";

/**
 * Buyer data needed by /profile and the shared settings sidebar.
 *
 * `name` maps to `profiles.display_name` in the database. `email` will come
 * from the auth provider (the profiles table does not store it yet), and the
 * two impact numbers are aggregated from completed orders.
 */

export type BuyerProfile = {
  id: string;
  name: string;
  email: string;
  initials: string;
  mealsRescuedThisMonth: number;
  savedThisMonthKyats: number;
};

/**
 * Single read boundary for the signed-in buyer's profile.
 *
 * Queries the profiles table and aggregates impact from completed orders.
 * The HTTP entry point is `src/app/api/buyer/profile/route.ts`.
 */
export async function getBuyerProfile(): Promise<BuyerProfile> {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) {
    return {
      id: "",
      name: "",
      email: "",
      initials: "",
      mealsRescuedThisMonth: 0,
      savedThisMonthKyats: 0,
    };
  }

  const db = getDb();
  const profile = await db
    .select({
      id: profiles.id,
      displayName: profiles.displayName,
    })
    .from(profiles)
    .where(eq(profiles.id, buyerId))
    .limit(1);

  if (profile.length === 0) {
    return {
      id: "",
      name: "",
      email: "",
      initials: "",
      mealsRescuedThisMonth: 0,
      savedThisMonthKyats: 0,
    };
  }

  const p = profile[0];
  const name = p.displayName ?? "";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const impact = await db
    .select({
      mealsRescued: count(),
      saved: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`.mapWith(
        (val) => Number(val),
      ),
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
    email: "",
    initials,
    mealsRescuedThisMonth: Number(impact[0]?.mealsRescued ?? 0),
    savedThisMonthKyats: Number(impact[0]?.saved ?? 0),
  };
}
