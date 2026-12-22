import { getDb } from "@/db";
import { listingImages } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { isCurrentShopListing } from "@/lib/seller/context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const { id, imageId } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!isUuid(imageId)) return jsonError("Invalid image id.");
  if (!(await isCurrentShopListing(id))) return jsonError("Listing not found", 404);

  const db = getDb();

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
    .returning({ id: listingImages.id });

  if (deleted.length === 0) return jsonError("Image not found", 404);

  return Response.json({ ok: true });
}
