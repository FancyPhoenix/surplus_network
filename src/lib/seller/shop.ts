import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { shops, profiles, shopMembers } from "@/db/schema";
import { deletePhotos, uploadPhoto } from "@/lib/storage";
import type { RegisterShopInput } from "./form-shared";

export * from "./form-shared";

type RegisterResult = { ok: true; shopId: string } | { ok: false; message: string };

/** Creates a shop owned by the given user, reusing an existing profile. */
export async function registerShop(
  input: RegisterShopInput,
  userId: string,
): Promise<RegisterResult> {
  const db = getDb();

  const existingProfile = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  const existingMembership = await db
    .select({ role: shopMembers.role })
    .from(shopMembers)
    .where(eq(shopMembers.userId, userId))
    .limit(1);

  if (existingMembership.length > 0 && existingMembership[0].role === "owner") {
    return { ok: false, message: "You already own a shop." };
  }

  // The profile id must equal the Neon Auth user id: every session lookup
  // (seller membership, buyer context, admin check) matches on it.
  let profileId = existingProfile[0]?.id;
  if (!profileId) {
    await db
      .insert(profiles)
      .values({ id: userId, displayName: input.shopName, phone: input.phone })
      .onConflictDoNothing();
    profileId = userId;
  }

  // The id is chosen here so the photo can be stored under the shop's folder.
  const shopId = randomUUID();
  let photoKey: string | null = null;
  if (input.photo) {
    const upload = await uploadPhoto(input.photo, "shops", shopId);
    if (!upload.ok) return { ok: false, message: upload.message };
    photoKey = upload.key;
  }

  let shop: { id: string } | undefined;
  try {
    [shop] = await db
      .insert(shops)
      .values({
        id: shopId,
        createdBy: profileId,
        name: input.shopName,
        category: input.shopType,
        currency: "MMK",
        address: input.address,
        phone: input.phone,
        photoUrl: photoKey,
        latitude: input.latitude !== undefined ? String(input.latitude) : null,
        longitude: input.longitude !== undefined ? String(input.longitude) : null,
        isActive: true,
        isApproved: false,
      })
      .returning({ id: shops.id });
  } catch (error) {
    await deletePhotos([photoKey]);
    throw error;
  }

  if (!shop) {
    await deletePhotos([photoKey]);
    return { ok: false, message: "Failed to create shop." };
  }

  await db.insert(shopMembers).values({
    shopId: shop.id,
    userId: profileId,
    role: "owner",
  });

  return { ok: true, shopId: shop.id };
}