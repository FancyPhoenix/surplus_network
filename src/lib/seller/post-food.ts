/**
 * Server-only backend for posting food.
 *
 * Client-safe contracts live in `form-shared.ts`; UI components import those
 * directly so the Postgres driver never enters a client bundle.
 */

import { getDb } from "@/db";
import { listings, shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { PostFoodInput } from "./form-shared";

export * from "./form-shared";

type PostFoodResult = { ok: true; listingId: string } | { ok: false; message: string };

/** Inserts a listing for either selling mode. */
export async function postFood(input: PostFoodInput): Promise<PostFoodResult> {
  const db = getDb();

  const shop = await db
    .select({ isApproved: shops.isApproved })
    .from(shops)
    .where(eq(shops.id, input.shopId))
    .limit(1);
  if (shop.length === 0 || !shop[0].isApproved) {
    return { ok: false, message: "Your shop must be approved before posting food." };
  }

  const isDiscount = input.kind === "discount";
  const pickupUntil = new Date(input.pickupTime);

  if (Number.isNaN(pickupUntil.getTime())) {
    return { ok: false, message: "Choose a valid pick-up time." };
  }

  const [listing] = await db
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

  if (!listing) {
    return { ok: false, message: "Failed to create listing." };
  }

  return { ok: true, listingId: listing.id };
}
