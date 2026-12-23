/**
 * Server-only backend for posting food.
 *
 * Client-safe contracts live in `form-shared.ts`; UI components import those
 * directly so the Postgres driver never enters a client bundle.
 */

import { getDb } from "@/db";
import { listingImages, listings, shops } from "@/db/schema";
import { deletePhotos, uploadPhoto } from "@/lib/storage";
import { eq } from "drizzle-orm";
import type { PostFoodInput } from "./form-shared";

export * from "./form-shared";

type PostFoodResult = { ok: true; listingId: string } | { ok: false; message: string };

/** Inserts a listing for either selling mode. */
export async function postFood(input: PostFoodInput): Promise<PostFoodResult> {
  const db = getDb();

  const shop = await db
    .select({ isApproved: shops.isApproved, latitude: shops.latitude, longitude: shops.longitude })
    .from(shops)
    .where(eq(shops.id, input.shopId))
    .limit(1);
  if (shop.length === 0 || !shop[0].isApproved) {
    return { ok: false, message: "Your shop must be approved before posting food." };
  }
  if (shop[0].latitude === null || shop[0].longitude === null) {
    return { ok: false, message: "Set your shop location before posting food." };
  }

  const isDiscount = input.kind === "discount";
  const pickupUntil = new Date(input.pickupTime);

  if (Number.isNaN(pickupUntil.getTime())) {
    return { ok: false, message: "Choose a valid pick-up time." };
  }

  const upload = await uploadPhoto(input.photo, "listings", input.shopId);
  if (!upload.ok) return { ok: false, message: upload.message };

  let listingId: string;
  try {
    listingId = await db.transaction(async (tx) => {
      const [listing] = await tx
        .insert(listings)
        .values({
          shopId: input.shopId,
          name: input.name,
          kind: input.kind,
          price: isDiscount ? String(input.yourPrice ?? 0) : null,
          originalPrice: isDiscount && input.normalPrice ? String(input.normalPrice) : null,
          quantityAvailable: input.quantity,
          quantityLeft: input.quantity,
          status: "available",
          pickupUntil,
          allergens: input.allergens,
          description: input.description ?? null,
          safeToEat: !isDiscount && (input.safeToEat ?? false),
        })
        .returning({ id: listings.id });
      await tx
        .insert(listingImages)
        .values({ listingId: listing.id, storagePath: upload.key, position: 0 });
      return listing.id;
    });
  } catch (error) {
    // Nothing was saved, so the uploaded photo is unused.
    await deletePhotos([upload.key]);
    throw error;
  }

  return { ok: true, listingId };
}
