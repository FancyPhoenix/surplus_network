import { getDb } from "@/db";
import { listings, listingImages } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { requireShopStaff } from "@/lib/seller/auth";
import { deletePhotos, isPhotoKey, photoUrl, uploadPhoto } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_IMAGES_PER_LISTING = 5;

async function findListing(id: string) {
  const [listing] = await getDb()
    .select({ id: listings.id, shopId: listings.shopId })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);
  return listing;
}

/** The listing's photos in order, each with a short-lived signed URL. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

  const listing = await findListing(id);
  if (!listing) return jsonError("Listing not found", 404);

  // Enforce shop membership.
  const auth = await requireShopStaff(listing.shopId);
  if (auth instanceof Response) return auth;

  const images = await getDb()
    .select({
      id: listingImages.id,
      storagePath: listingImages.storagePath,
      position: listingImages.position,
    })
    .from(listingImages)
    .where(eq(listingImages.listingId, id))
    .orderBy(asc(listingImages.position), asc(listingImages.createdAt));

  const withUrls = await Promise.all(
    images.map(async ({ storagePath, ...image }) => ({
      ...image,
      url: isPhotoKey(storagePath, "listings", listing.shopId) ? await photoUrl(storagePath) : null,
    })),
  );

  return Response.json(withUrls, { headers: { "Cache-Control": "no-store" } });
}

/**
 * Adds a photo: multipart form data with a `photo` file (JPEG, PNG or WebP,
 * max 4 MB) and an optional `position`. The server uploads it, so a client
 * can never attach a storage key of its own choosing.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

  const listing = await findListing(id);
  if (!listing) return jsonError("Listing not found", 404);

  // Enforce shop membership.
  const auth = await requireShopStaff(listing.shopId);
  if (auth instanceof Response) return auth;

  const form = await req.formData().catch(() => null);
  const photo = form?.get("photo");
  if (!form || !photo || typeof photo === "string") {
    return jsonError('Send multipart form data with a "photo" file.');
  }

  const positionRaw = form.get("position");
  let position: number | undefined;
  if (positionRaw !== null && positionRaw !== "") {
    const parsed = Number(positionRaw);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 1000) {
      return jsonError("Position must be a whole number between 0 and 1000.");
    }
    position = parsed;
  }

  const db = getDb();
  const existing = await db
    .select({ id: listingImages.id })
    .from(listingImages)
    .where(eq(listingImages.listingId, id));
  if (existing.length >= MAX_IMAGES_PER_LISTING) {
    return jsonError("Maximum of 5 images per listing.", 400);
  }

  const upload = await uploadPhoto(photo, "listings", listing.shopId);
  if (!upload.ok) return jsonError(upload.message);

  let image: { id: string; position: number } | undefined;
  try {
    [image] = await db
      .insert(listingImages)
      .values({ listingId: id, storagePath: upload.key, position: position ?? existing.length })
      .returning({ id: listingImages.id, position: listingImages.position });
  } catch (error) {
    await deletePhotos([upload.key]);
    throw error;
  }
  if (!image) {
    await deletePhotos([upload.key]);
    return jsonError("Failed to add image.", 500);
  }

  return Response.json({ ...image, url: await photoUrl(upload.key) }, { status: 201 });
}
