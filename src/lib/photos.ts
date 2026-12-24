/**
 * Database-aware photo helpers: which stored photos belong to which listing
 * or shop, and signed URLs for showing them. Server-side only.
 *
 * A photo is shown only when its key sits under the owning shop's folder, so
 * a row can never display another shop's photo.
 */

import { asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { listingImages, listings, shops } from "@/db/schema";
import { isPhotoKey, photoUrl } from "@/lib/storage";

/** Adds `photoUrl` (the listing's first photo, signed) to each listing. */
export async function attachListingPhotos<T extends { id: string; shopId: string }>(
  items: T[],
): Promise<(T & { photoUrl: string | null })[]> {
  if (items.length === 0) return [];

  const rows = await getDb()
    .select({ listingId: listingImages.listingId, key: listingImages.storagePath })
    .from(listingImages)
    .where(inArray(listingImages.listingId, items.map((item) => item.id)))
    .orderBy(asc(listingImages.position), asc(listingImages.createdAt));

  const shopOf = new Map(items.map((item) => [item.id, item.shopId]));
  const firstKey = new Map<string, string>();
  for (const row of rows) {
    if (firstKey.has(row.listingId)) continue;
    if (isPhotoKey(row.key, "listings", shopOf.get(row.listingId))) {
      firstKey.set(row.listingId, row.key);
    }
  }

  return Promise.all(
    items.map(async (item) => ({ ...item, photoUrl: await photoUrl(firstKey.get(item.id)) })),
  );
}

/** Signed URL for a shop's photo, or null when it has none (or a legacy value). */
export async function shopPhotoUrl(shop: { id: string; photoUrl: string | null }) {
  return isPhotoKey(shop.photoUrl, "shops", shop.id) ? photoUrl(shop.photoUrl) : null;
}

/**
 * Stored photo keys of the given listings, to delete after the rows go. Only
 * keys inside each listing's own shop folder are returned, so a bad row can
 * never cause another shop's photo to be deleted.
 */
export async function listingPhotoKeys(listingIds: string[]): Promise<string[]> {
  if (listingIds.length === 0) return [];
  const rows = await getDb()
    .select({ key: listingImages.storagePath, shopId: listings.shopId })
    .from(listingImages)
    .innerJoin(listings, eq(listings.id, listingImages.listingId))
    .where(inArray(listingImages.listingId, listingIds));
  return rows.filter((row) => isPhotoKey(row.key, "listings", row.shopId)).map((row) => row.key);
}

/** Every stored photo key of a shop (its photo and its listings' photos), own folder only. */
export async function shopPhotoKeys(shopId: string): Promise<string[]> {
  const db = getDb();
  const [shop] = await db
    .select({ photoUrl: shops.photoUrl })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);
  const rows = await db
    .select({ key: listingImages.storagePath })
    .from(listingImages)
    .innerJoin(listings, eq(listings.id, listingImages.listingId))
    .where(eq(listings.shopId, shopId));
  const shopKey = isPhotoKey(shop?.photoUrl, "shops", shopId) ? [shop.photoUrl] : [];
  return [...shopKey, ...rows.map((row) => row.key).filter((key) => isPhotoKey(key, "listings", shopId))];
}
