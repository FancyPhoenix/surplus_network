/**
 * Server-only backend for editing listings.
 *
 * Client-safe contracts live in `form-shared.ts`.
 */

import { cache } from "react";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { listingImages, listings, shops } from "@/db/schema";
import { isUuid } from "@/lib/api/validation";
import { attachListingPhotos, listingPhotoKeys } from "@/lib/photos";
import { isOnOffer } from "@/lib/listing";
import { toPickupInput } from "@/lib/time";
import { deletePhotos, isPhotoKey, uploadPhoto } from "@/lib/storage";
import { getCurrentShopId, getCurrentShopIdForRole } from "./context";
import {
  formatKs,
  postFoodDemo,
  splitAllergens,
  type EditFoodInput,
  type PostFoodDraft,
  type SellerEditFood,
  type SellingType,
} from "./form-shared";

export * from "./form-shared";

type EditFoodResult = { ok: true } | { ok: false; message: string };

/** One listing, shaped for the "Edit food" form. Cached per render. */
export const getSellerFoodForEdit = cache(async (id: string): Promise<SellerEditFood | null> => {
  if (!isUuid(id)) return null;

  const shopId = await getCurrentShopId();
  if (!shopId) return null;

  const db = getDb();
  const found = await db
    .select()
    .from(listings)
    .where(and(eq(listings.id, id), eq(listings.shopId, shopId)))
    .limit(1);

  if (found.length === 0) return null;
  const listing = found[0];

  const shop = await db
    .select({ name: shops.name })
    .from(shops)
    .where(eq(shops.id, listing.shopId))
    .limit(1);

  const kind = listing.kind as SellingType;
  const isDiscount = kind === "discount";
  const quantity = Number(listing.quantityLeft);
  const allergens = splitAllergens(listing.allergens ?? []);
  const [withPhoto] = await attachListingPhotos([{ id: listing.id, shopId: listing.shopId }]);

  return {
    id: listing.id,
    photoUrl: withPhoto.photoUrl,
    shopName: shop[0]?.name ?? "",
    approvalLabel: isOnOffer(listing) ? "Live" : "Ended",
    statusLine: `${quantity} left`,
    name: listing.name,
    expirationDate: listing.expirationDate ?? "",
    kind,
    normalPrice: isDiscount && listing.originalPrice ? formatKs(listing.originalPrice) : "",
    yourPrice: isDiscount && listing.price ? formatKs(listing.price) : "",
    quantity,
    quantityLabel: postFoodDemo[kind].quantityLabel,
    pickupTime: toPickupInput(new Date(listing.pickupUntil)),
    allergens: allergens.chips,
    otherAllergens: allergens.other,
    description: listing.description ?? "",
    safeToEat: !isDiscount && listing.safeToEat,
  };
});

/**
 * An old post's details, to start a new one with ("Post again"). The photo,
 * pick-up time and food-safety confirmation are left out: they describe
 * today's food, so the seller gives them again.
 */
export async function getPostAgainDraft(id: unknown): Promise<PostFoodDraft | null> {
  if (!isUuid(id)) return null;
  const shopId = await getCurrentShopId();
  if (!shopId) return null;

  const [listing] = await getDb()
    .select()
    .from(listings)
    .where(and(eq(listings.id, id), eq(listings.shopId, shopId)))
    .limit(1);
  if (!listing) return null;

  const { chips, other } = splitAllergens(listing.allergens ?? []);
  return {
    kind: listing.kind,
    name: listing.name,
    expirationDate: listing.expirationDate ?? "",
    normalPrice: listing.originalPrice ? formatKs(listing.originalPrice) : "",
    yourPrice: listing.price ? formatKs(listing.price) : "",
    // A sold-out post has 0 left; start from the amount first posted.
    quantity: Math.max(1, listing.quantityAvailable),
    allergens: chips,
    otherAllergens: other,
    description: listing.description ?? "",
  };
}

/** Backend for editing a listing. */
export async function saveFoodEdit(input: EditFoodInput): Promise<EditFoodResult> {
  if (!isUuid(input.id)) {
    return { ok: false, message: "This post no longer exists." };
  }

  if (!(await getCurrentShopId())) return { ok: false, message: "No shop found." };
  // Changing a listing needs the manager role or higher, as in /api/seller/listings/[id].
  const shopId = await getCurrentShopIdForRole("manager");
  if (!shopId) return { ok: false, message: "You need to be the shop owner or a manager to do this." };

  const db = getDb();
  const isDiscount = input.kind === "discount";

  // Upload first: a failed upload changes nothing.
  let newKey: string | null = null;
  if (input.photo) {
    const upload = await uploadPhoto(input.photo, "listings", shopId);
    if (!upload.ok) return { ok: false, message: upload.message };
    newKey = upload.key;
  }

  let replacedKey: string | null = null;
  let updated: boolean;
  try {
    updated = await db.transaction(async (tx) => {
      const result = await tx
        .update(listings)
        .set({
          name: input.name,
          ...(input.expirationDate !== undefined ? { expirationDate: input.expirationDate } : {}),
          kind: input.kind,
          price: isDiscount ? String(input.yourPrice ?? 0) : null,
          originalPrice: isDiscount && input.normalPrice ? String(input.normalPrice) : null,
          quantityAvailable: input.quantity,
          quantityLeft: input.quantity,
          pickupUntil: input.pickupUntil,
          allergens: input.allergens,
          description: input.description ?? null,
          safeToEat: !isDiscount ? (input.safeToEat ?? false) : false,
        })
        .where(and(eq(listings.id, input.id), eq(listings.shopId, shopId)))
        .returning({ id: listings.id });
      if (result.length === 0) return false;

      if (newKey) {
        // The new photo replaces the cover (first) photo; any others stay.
        const [cover] = await tx
          .select({ id: listingImages.id, key: listingImages.storagePath })
          .from(listingImages)
          .where(eq(listingImages.listingId, input.id))
          .orderBy(asc(listingImages.position), asc(listingImages.createdAt))
          .limit(1);
        if (cover) {
          await tx.delete(listingImages).where(eq(listingImages.id, cover.id));
          replacedKey = cover.key;
        }
        await tx
          .insert(listingImages)
          .values({ listingId: input.id, storagePath: newKey, position: 0 });
      }
      return true;
    });
  } catch (error) {
    await deletePhotos([newKey]);
    throw error;
  }

  if (!updated) {
    await deletePhotos([newKey]);
    return { ok: false, message: "This post no longer exists." };
  }

  // Only delete the old photo if it was this shop's own.
  if (isPhotoKey(replacedKey, "listings", shopId)) await deletePhotos([replacedKey]);
  return { ok: true };
}

/** Backend for deleting a listing. */
export async function deleteFoodListing(id: string): Promise<EditFoodResult> {
  if (!isUuid(id)) {
    return { ok: false, message: "This post no longer exists." };
  }

  if (!(await getCurrentShopId())) return { ok: false, message: "No shop found." };
  // Changing a listing needs the manager role or higher, as in /api/seller/listings/[id].
  const shopId = await getCurrentShopIdForRole("manager");
  if (!shopId) return { ok: false, message: "You need to be the shop owner or a manager to do this." };

  const db = getDb();
  const photoKeys = await listingPhotoKeys([id]);
  const result = await db
    .delete(listings)
    .where(and(eq(listings.id, id), eq(listings.shopId, shopId)))
    .returning({ id: listings.id });

  if (result.length === 0) {
    return { ok: false, message: "This post no longer exists." };
  }

  await deletePhotos(photoKeys);
  return { ok: true };
}
