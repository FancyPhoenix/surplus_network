import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { shops, profiles, shopMembers } from "@/db/schema";
import { deletePhotos, uploadPhoto } from "@/lib/storage";
import type { RegisterShopInput } from "./form-shared";

export * from "./form-shared";

type RegisterResult = { ok: true; shopId: string } | { ok: false; message: string };

const ALREADY_OWNER = { ok: false, message: "You already own a shop." } as const;

/**
 * Creates a shop owned by the given user, reusing an existing profile. The
 * shop and its owner are saved together or not at all, and two requests sent
 * at once can't create two shops.
 */
export async function registerShop(
  input: RegisterShopInput,
  userId: string,
): Promise<RegisterResult> {
  const db = getDb();

  const ownsShop = (reader: Pick<typeof db, "select">) =>
    reader
      .select({ shopId: shopMembers.shopId })
      .from(shopMembers)
      .where(and(eq(shopMembers.userId, userId), eq(shopMembers.role, "owner")))
      .limit(1);

  // Checked again below; this one avoids a pointless upload.
  if ((await ownsShop(db)).length > 0) return ALREADY_OWNER;

  // The id is chosen here so the photo can be stored under the shop's folder.
  const shopId = randomUUID();
  let photoKey: string | null = null;
  if (input.photo) {
    const upload = await uploadPhoto(input.photo, "shops", shopId);
    if (!upload.ok) return { ok: false, message: upload.message };
    photoKey = upload.key;
  }

  let created: boolean;
  try {
    created = await db.transaction(async (tx) => {
      // The profile id must equal the Neon Auth user id: every session lookup
      // (seller membership, buyer context, admin check) matches on it.
      await tx
        .insert(profiles)
        .values({ id: userId, displayName: input.shopName, phone: input.phone })
        .onConflictDoNothing();
      // Lock the profile, so a second request waits here and then sees the first shop.
      await tx.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, userId)).for("update");
      if ((await ownsShop(tx)).length > 0) return false;

      await tx.insert(shops).values({
        id: shopId,
        createdBy: userId,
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
      });
      await tx.insert(shopMembers).values({ shopId, userId, role: "owner" });
      return true;
    });
  } catch (error) {
    await deletePhotos([photoKey]);
    throw error;
  }

  if (!created) {
    await deletePhotos([photoKey]);
    return ALREADY_OWNER;
  }
  return { ok: true, shopId };
}
