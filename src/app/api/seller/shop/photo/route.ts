import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { jsonError } from "@/lib/api/validation";
import { shopPhotoUrl } from "@/lib/photos";
import { requireCurrentUserShopManager } from "@/lib/seller/auth";
import { replaceShopPhoto } from "@/lib/seller/edit-shop-details";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Replaces the shop photo: multipart form data with a `photo` file (JPEG,
 * PNG or WebP, max 4 MB). Owners and managers only, as for shop details.
 */
export async function PUT(req: Request) {
  const auth = await requireCurrentUserShopManager();
  if (auth instanceof Response) return auth;

  const form = await req.formData().catch(() => null);
  const photo = form?.get("photo");
  if (!photo || typeof photo === "string") {
    return jsonError('Send multipart form data with a "photo" file.');
  }

  const result = await replaceShopPhoto(auth.shopId, photo);
  if (!result.ok) return jsonError(result.message, result.message === "Shop not found." ? 404 : 400);

  const [shop] = await getDb()
    .select({ id: shops.id, photoUrl: shops.photoUrl })
    .from(shops)
    .where(eq(shops.id, auth.shopId))
    .limit(1);

  return Response.json(
    { ok: true, photoUrl: shop ? await shopPhotoUrl(shop) : null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
