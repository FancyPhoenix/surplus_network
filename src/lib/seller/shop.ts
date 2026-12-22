/**
 * Server-only backend for shop registration.
 *
 * Client-safe contracts live in `form-shared.ts`.
 */

import { getDb } from "@/db";
import { shops, profiles, shopMembers } from "@/db/schema";
import type { RegisterShopInput } from "./form-shared";

export * from "./form-shared";

type RegisterResult = { ok: true; shopId: string } | { ok: false; message: string };

/** Creates a profile and its shop. New shops start unapproved. */
export async function registerShop(input: RegisterShopInput): Promise<RegisterResult> {
  const db = getDb();

  const [profile] = await db
    .insert(profiles)
    .values({ displayName: input.shopName, phone: input.phone })
    .returning({ id: profiles.id });

  if (!profile) {
    return { ok: false, message: "Failed to create profile." };
  }

  const [shop] = await db
    .insert(shops)
    .values({
      createdBy: profile.id,
      name: input.shopName,
      category: input.shopType,
      currency: "MMK",
      address: input.address,
      phone: input.phone,
      photoUrl: input.photoName,
      latitude: input.latitude !== undefined ? String(input.latitude) : null,
      longitude: input.longitude !== undefined ? String(input.longitude) : null,
      isActive: true,
      isApproved: false,
    })
    .returning({ id: shops.id });

  if (!shop) {
    return { ok: false, message: "Failed to create shop." };
  }

  // Link the profile as the shop owner.
  await db.insert(shopMembers).values({
    shopId: shop.id,
    userId: profile.id,
    role: "owner",
  });

  return { ok: true, shopId: shop.id };
}
