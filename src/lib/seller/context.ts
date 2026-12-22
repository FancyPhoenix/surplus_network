import { getDb } from "@/db";
import { shops } from "@/db/schema";

/**
 * Placeholder shop context until authentication is wired up.
 *
 * Every seller page/action resolves the signed-in shop through this function,
 * so swapping in a session lookup later only changes this module.
 */
export async function getCurrentShopId(): Promise<string | null> {
  const db = getDb();
  const found = await db
    .select({ id: shops.id })
    .from(shops)
    .orderBy(shops.createdAt)
    .limit(1);

  return found[0]?.id ?? null;
}
