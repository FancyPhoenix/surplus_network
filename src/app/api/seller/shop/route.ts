import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  isForeignKeyViolation,
  jsonError,
  readJsonObject,
  requiredText,
} from "@/lib/api/validation";
import { shopPhotoKeys, shopPhotoUrl } from "@/lib/photos";
import { deletePhotos } from "@/lib/storage";
import {
  requireCurrentUserShopManager,
  requireCurrentUserShopOwner,
  requireCurrentUserShopStaff,
} from "@/lib/seller/auth";
import { getCurrentUserId } from "@/lib/seller/context";
import { saveShopDetails } from "@/lib/seller/edit-shop-details";
import { isShopType } from "@/lib/seller/form-shared";
import { registerShop } from "@/lib/seller/shop";
import type { RegisterShopInput } from "@/lib/seller/form-shared";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const PHONE_PATTERN = /^[0-9+\s-]{6,20}$/;

function parseRegisterInput(body: unknown): RegisterShopInput | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }

  const record = body as Record<string, unknown>;
  const shopName = requiredText(record.shopName, 200);
  const address = requiredText(record.address, 1000);
  const phone = requiredText(record.phone, 32);
  const shopType = record.shopType;
  const latitudeRaw = record.latitude;
  const longitudeRaw = record.longitude;

  if (!shopName || !address || !phone) return null;
  if (!isShopType(shopType)) return null;
  if (!PHONE_PATTERN.test(phone)) return null;

  let latitude: number | undefined;
  let longitude: number | undefined;

  if (latitudeRaw !== undefined && latitudeRaw !== null) {
    const lat = Number(latitudeRaw);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) return null;
    latitude = lat;
  }
  if (longitudeRaw !== undefined && longitudeRaw !== null) {
    const lng = Number(longitudeRaw);
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) return null;
    longitude = lng;
  }

  return {
    shopName,
    shopType,
    address,
    phone,
    ...(latitude !== undefined ? { latitude } : {}),
    ...(longitude !== undefined ? { longitude } : {}),
  };
}

export async function GET() {
  const auth = await requireCurrentUserShopStaff();
  if (auth instanceof Response) return auth;

  const { shopId } = auth;

  const db = getDb();
  const shop = await db
    .select({
      id: shops.id,
      name: shops.name,
      category: shops.category,
      address: shops.address,
      phone: shops.phone,
      photoUrl: shops.photoUrl,
      latitude: shops.latitude,
      longitude: shops.longitude,
      isActive: shops.isActive,
      isApproved: shops.isApproved,
      approvedAt: shops.approvedAt,
      createdAt: shops.createdAt,
      updatedAt: shops.updatedAt,
    })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) return jsonError("Shop not found", 404);

  // The database holds a storage key; callers get a short-lived signed URL.
  return Response.json(
    { ...shop[0], photoUrl: await shopPhotoUrl(shop[0]) },
    { headers: NO_STORE },
  );
}

export async function POST(req: Request) {
  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  if (body.photoName !== undefined) return jsonError("Photos can't be sent as JSON. Upload the shop photo to PUT /api/seller/shop/photo as multipart form data (field \"photo\").");
  const input = parseRegisterInput(body);
  if (!input) return jsonError("Invalid shop registration data.");

  const userId = await getCurrentUserId();
  if (!userId) return jsonError("Not authenticated.", 401);

  const result = await registerShop(input, userId);
  if (!result.ok) return jsonError(result.message, 400);

  return Response.json({ ok: true, shopId: result.shopId }, { status: 201 });
}

export async function PATCH(req: Request) {
  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const shopName = requiredText(body.shopName, 200);
  const address = requiredText(body.address, 1000);
  const phone = requiredText(body.phone, 32);
  if (body.photoName !== undefined) return jsonError("Photos can't be sent as JSON. Upload the shop photo to PUT /api/seller/shop/photo as multipart form data (field \"photo\").");

  if (!shopName) return jsonError("Enter a shop name.");
  if (!isShopType(body.shopType)) return jsonError("Choose a valid shop type.");
  if (!address) return jsonError("Enter a shop address.");
  if (!phone || !PHONE_PATTERN.test(phone)) {
    return jsonError("Enter a valid contact phone number.");
  }

  // Owners and managers may edit shop details.
  const auth = await requireCurrentUserShopManager();
  if (auth instanceof Response) return auth;

  const result = await saveShopDetails({
    shopId: auth.shopId,
    shopName,
    shopType: body.shopType as import("@/lib/seller/form-shared").ShopTypeSlug,
    address,
    phone,
  });

  if (!result.ok) return jsonError(result.message, 404);

  return Response.json({ ok: true });
}

export async function DELETE() {
  const auth = await requireCurrentUserShopOwner();
  if (auth instanceof Response) return auth;

  const db = getDb();

  const shop = await db
    .select({ id: shops.id, isActive: shops.isActive })
    .from(shops)
    .where(eq(shops.id, auth.shopId))
    .limit(1);

  if (shop.length === 0) return jsonError("Shop not found", 404);

  const photoKeys = await shopPhotoKeys(auth.shopId);
  try {
    await db.delete(shops).where(eq(shops.id, auth.shopId));
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      return jsonError(
        "This shop has orders and cannot be deleted.",
        409,
      );
    }
    throw error;
  }

  await deletePhotos(photoKeys);
  return Response.json({ ok: true }, { headers: NO_STORE });
}
