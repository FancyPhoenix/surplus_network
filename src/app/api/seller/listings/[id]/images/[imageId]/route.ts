import { getDb } from "@/db";
import { listings, listingImages } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { requireShopStaff } from "@/lib/seller/auth";
import { deletePhotos, isPhotoKey } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const { id, imageId } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!isUuid(imageId)) return jsonError("Invalid image id.");

  const db = getDb();
  const listing = await db
    .select({ id: listings.id, shopId: listings.shopId })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (listing.length === 0) return jsonError("Listing not found", 404);

  // Enforce shop ownership.
  const auth = await requireShopStaff(listing[0].shopId);
  if (auth instanceof Response) return auth;

  // Verify the image belongs to this listing.
  const image = await db
    .select({ id: listingImages.id })
    .from(listingImages)
    .where(and(eq(listingImages.id, imageId), eq(listingImages.listingId, id)))
    .limit(1);

  if (image.length === 0) return jsonError("Image not found", 404);

  const deleted = await db
    .delete(listingImages)
    .where(eq(listingImages.id, imageId))
    .returning({ id: listingImages.id, key: listingImages.storagePath });

  if (deleted.length === 0) return jsonError("Image not found", 404);

  // Remove the file too, but only if it is in this shop's own folder.
  const key = deleted[0].key;
  if (isPhotoKey(key, "listings", listing[0].shopId)) await deletePhotos([key]);
  return Response.json({ ok: true });
}
