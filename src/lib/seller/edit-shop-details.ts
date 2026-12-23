/**
 * Server-only backend for editing shop details.
 *
 * Client-safe contracts live in `form-shared.ts`.
 */

import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { getCurrentShopId } from "./context";
import {
  isShopType,
  type EditShopDetailsInput,
  type ShopDetailsForEdit,
} from "./form-shared";

export * from "./form-shared";

type EditShopDetailsResult = { ok: true } | { ok: false; message: string };

/** Reads the signed-in seller's shop details; null when they have no shop. */
export async function getShopDetailsForEdit(): Promise<ShopDetailsForEdit | null> {
  const shopId = await getCurrentShopId();
  if (!shopId) return null;

  const [shop] = await getDb()
    .select({
      name: shops.name,
      category: shops.category,
      address: shops.address,
      phone: shops.phone,
    })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);
  if (!shop) return null;

  return {
    shopName: shop.name,
    shopType: isShopType(shop.category) ? shop.category : "other",
    address: shop.address,
    phone: shop.phone,
  };
}

/** Updates the shop identified by the seller session's shop id. */
export async function saveShopDetails(
  input: EditShopDetailsInput,
): Promise<EditShopDetailsResult> {
  if (!input.shopId) {
    return { ok: false, message: "No shop found. Register a shop first." };
  }

  const db = getDb();
  const result = await db
    .update(shops)
    .set({
      name: input.shopName,
      category: input.shopType,
      address: input.address,
      phone: input.phone,
      ...(input.photoName ? { photoUrl: input.photoName } : {}),
    })
    .where(eq(shops.id, input.shopId))
    .returning({ id: shops.id });

  if (result.length === 0) {
    return { ok: false, message: "Shop not found." };
  }

  return { ok: true };
}
