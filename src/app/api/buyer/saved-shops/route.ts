import { getDb } from "@/db";
import { savedShops, shops } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";
import { getCurrentBuyerId } from "@/lib/buyer/context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return jsonError("Not authenticated.", 401);

  const db = getDb();
  const saved = await db
    .select({
      id: savedShops.id,
      shopId: savedShops.shopId,
      createdAt: savedShops.createdAt,
      shop: {
        id: shops.id,
        name: shops.name,
        category: shops.category,
        address: shops.address,
        phone: shops.phone,
        photoUrl: shops.photoUrl,
        isApproved: shops.isApproved,
      },
    })
    .from(savedShops)
    .innerJoin(shops, eq(savedShops.shopId, shops.id))
    .where(eq(savedShops.buyerId, buyerId))
    .orderBy(savedShops.createdAt);

  return Response.json(saved, { headers: NO_STORE });
}

export async function POST(req: Request) {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return jsonError("Not authenticated.", 401);

  const body = await readJsonObject(req);
  if (!body || typeof body !== "object") {
    return jsonError("Expected a JSON object.");
  }

  const shopId = body.shopId;
  if (!isUuid(shopId)) return jsonError("Invalid shop id.");

  const db = getDb();

  // Verify the shop exists and is active.
  const shop = await db
    .select({ id: shops.id, isActive: shops.isActive })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) return jsonError("Shop not found", 404);
  if (!shop[0].isActive) return jsonError("Shop is not active.", 400);

  // Check if already saved.
  const existing = await db
    .select({ id: savedShops.id })
    .from(savedShops)
    .where(and(eq(savedShops.buyerId, buyerId), eq(savedShops.shopId, shopId)))
    .limit(1);

  if (existing.length > 0) {
    return jsonError("Shop is already saved.", 400);
  }

  const [saved] = await db
    .insert(savedShops)
    .values({ buyerId, shopId })
    .returning({ id: savedShops.id, shopId: savedShops.shopId });

  if (!saved) return jsonError("Failed to save shop.", 500);

  return Response.json(saved, { status: 201, headers: NO_STORE });
}

export async function DELETE(req: Request) {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return jsonError("Not authenticated.", 401);

  const body = await readJsonObject(req);
  if (!body || typeof body !== "object") {
    return jsonError("Expected a JSON object.");
  }

  const shopId = body.shopId;
  if (!isUuid(shopId)) return jsonError("Invalid shop id.");

  const db = getDb();

  const deleted = await db
    .delete(savedShops)
    .where(and(eq(savedShops.buyerId, buyerId), eq(savedShops.shopId, shopId)))
    .returning({ id: savedShops.id });

  if (deleted.length === 0) return jsonError("Saved shop not found.", 404);

  return Response.json({ ok: true }, { headers: NO_STORE });
}