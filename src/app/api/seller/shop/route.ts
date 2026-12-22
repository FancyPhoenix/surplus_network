import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  jsonError,
  optionalText,
  readJsonObject,
  requiredText,
} from "@/lib/api/validation";
import { getCurrentShopId } from "@/lib/seller/context";
import { saveShopDetails } from "@/lib/seller/edit-shop-details";
import { isShopType } from "@/lib/seller/form-shared";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const PHONE_PATTERN = /^[0-9+\s-]{6,20}$/;

export async function GET() {
  const shopId = await getCurrentShopId();
  if (!shopId) return jsonError("Shop not found", 404);

  const db = getDb();
  const shop = await db
    .select({
      id: shops.id,
      name: shops.name,
      category: shops.category,
      address: shops.address,
      phone: shops.phone,
      photoUrl: shops.photoUrl,
    })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) return jsonError("Shop not found", 404);

  return Response.json(shop[0], { headers: NO_STORE });
}

export async function PATCH(req: Request) {
  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const shopName = requiredText(body.shopName, 200);
  const address = requiredText(body.address, 1000);
  const phone = requiredText(body.phone, 32);
  const photoName = optionalText(body.photoName, 500);

  if (!shopName) return jsonError("Enter a shop name.");
  if (!isShopType(body.shopType)) return jsonError("Choose a valid shop type.");
  if (!address) return jsonError("Enter a shop address.");
  if (!phone || !PHONE_PATTERN.test(phone)) {
    return jsonError("Enter a valid contact phone number.");
  }
  if (photoName === null) return jsonError("Invalid photo name.");

  const shopId = await getCurrentShopId();
  if (!shopId) return jsonError("Shop not found", 404);

  const result = await saveShopDetails({
    shopId,
    shopName,
    shopType: body.shopType,
    address,
    phone,
    ...(photoName ? { photoName } : {}),
  });

  if (!result.ok) return jsonError(result.message, 404);

  return Response.json({ ok: true });
}
