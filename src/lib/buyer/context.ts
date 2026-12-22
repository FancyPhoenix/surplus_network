import { getDb } from "@/db";
import { profiles } from "@/db/schema";

/**
 * Placeholder buyer context until authentication is wired up.
 *
 * Buyer reads and writes resolve the current profile through this function,
 * so swapping in a real session lookup later only changes this module.
 */
export async function getCurrentBuyerId(): Promise<string | null> {
  const db = getDb();
  const found = await db
    .select({ id: profiles.id })
    .from(profiles)
    .orderBy(profiles.createdAt)
    .limit(1);

  return found[0]?.id ?? null;
}
