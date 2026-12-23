/**
 * Server-only backend for editing shop details.
 *
 * Client-safe contracts live in `form-shared.ts`.
 */

import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { deletePhotos, isPhotoKey, uploadPhoto } from "@/lib/storage";
import { shopPhotoUrl } from "@/lib/photos";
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
      id: shops.id,
      name: shops.name,
      category: shops.category,
      address: shops.address,
      phone: shops.phone,
      photoUrl: shops.photoUrl,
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
    photoUrl: await shopPhotoUrl(shop),
  };
}

/**
 * Uploads `photo` (when given) for the shop, runs `update` with the new key,
 * then deletes the old photo. A failed update deletes the new upload instead.
 */
async function withShopPhoto(
  shopId: string,
  photo: File | undefined,
  update: (photoKey: string | null) => Promise<boolean>,
): Promise<EditShopDetailsResult> {
  let newKey: string | null = null;
  let oldKey: string | null = null;
  if (photo) {
    const upload = await uploadPhoto(photo, "shops", shopId);
    if (!upload.ok) return { ok: false, message: upload.message };
    newKey = upload.key;
    const [before] = await getDb()
      .select({ photoUrl: shops.photoUrl })
      .from(shops)
      .where(eq(shops.id, shopId))
      .limit(1);
    oldKey = before?.photoUrl ?? null;
  }

  let updated: boolean;
  try {
    updated = await update(newKey);
  } catch (error) {
    await deletePhotos([newKey]);
    throw error;
  }
  if (!updated) {
    await deletePhotos([newKey]);
    return { ok: false, message: "Shop not found." };
  }

  // Only delete the old photo if it was this shop's own.
  if (newKey && oldKey !== newKey && isPhotoKey(oldKey, "shops", shopId)) {
    await deletePhotos([oldKey]);
  }
  return { ok: true };
}

/** Replaces only the shop's photo (used by PUT /api/seller/shop/photo). */
export async function replaceShopPhoto(shopId: string, photo: File): Promise<EditShopDetailsResult> {
  return withShopPhoto(shopId, photo, async (photoKey) => {
    const result = await getDb()
      .update(shops)
      .set({ photoUrl: photoKey, rejectedAt: null, rejectionReason: null })
      .where(eq(shops.id, shopId))
      .returning({ id: shops.id });
    return result.length > 0;
  });
}

/** Updates the shop identified by the seller session's shop id. */
export async function saveShopDetails(
  input: EditShopDetailsInput,
): Promise<EditShopDetailsResult> {
  if (!input.shopId) {
    return { ok: false, message: "No shop found. Register a shop first." };
  }

  return withShopPhoto(input.shopId, input.photo, async (photoKey) => {
    const result = await getDb()
      .update(shops)
      .set({
        name: input.shopName,
        category: input.shopType,
        address: input.address,
        phone: input.phone,
        ...(photoKey ? { photoUrl: photoKey } : {}),
        // A rejected shop is sent for review again; for others these are already null.
        rejectedAt: null,
        rejectionReason: null,
      })
      .where(eq(shops.id, input.shopId))
      .returning({ id: shops.id });
    return result.length > 0;
  });
}
