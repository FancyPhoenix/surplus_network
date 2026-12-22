import { getDb } from "@/db";
import { listings, listingImages } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject, optionalText } from "@/lib/api/validation";
import { requireShopStaff } from "@/lib/seller/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_IMAGES_PER_LISTING = 5;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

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

  const images = await db
    .select({
      id: listingImages.id,
      storagePath: listingImages.storagePath,
      position: listingImages.position,
    })
    .from(listingImages)
    .where(eq(listingImages.listingId, id))
    .orderBy(listingImages.position);

  return Response.json(images, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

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

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const storagePath = optionalText(body.storagePath, 500);
  if (!storagePath) {
    return jsonError("storagePath is required.");
  }

  const positionRaw = body.position;
  let position: number | undefined;
  if (positionRaw !== undefined && positionRaw !== null) {
    const parsed = Number(positionRaw);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 1000) {
      return jsonError("Position must be a whole number between 0 and 1000.");
    }
    position = parsed;
  }

  const existing = await db
    .select({ id: listingImages.id })
    .from(listingImages)
    .where(eq(listingImages.listingId, id));

  if (existing.length >= MAX_IMAGES_PER_LISTING) {
    return jsonError("Maximum of 5 images per listing.", 400);
  }

  const [image] = await db
    .insert(listingImages)
    .values({
      listingId: id,
      storagePath,
      position: position ?? existing.length,
    })
    .returning({ id: listingImages.id, storagePath: listingImages.storagePath, position: listingImages.position });

  if (!image) return jsonError("Failed to add image.", 500);

  return Response.json(image, { status: 201 });
}
