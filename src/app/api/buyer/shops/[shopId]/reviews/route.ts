import { getDb } from "@/db";
import { orders, profiles, reviews, shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";
import { getCurrentBuyerId } from "@/lib/buyer/context";
import { getVerifiedPickupOrder } from "@/lib/pickup";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ shopId: string }> },
) {
  const { shopId } = await params;
  if (!isUuid(shopId)) return jsonError("Invalid shop id.");

  const db = getDb();
  const shop = await db
    .select({ id: shops.id })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) return jsonError("Shop not found", 404);

  const shopReviews = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      createdAt: reviews.createdAt,
      updatedAt: reviews.updatedAt,
      buyer: {
        id: profiles.id,
        displayName: profiles.displayName,
      },
    })
    .from(reviews)
    .innerJoin(orders, eq(reviews.orderId, orders.id))
    .innerJoin(profiles, eq(orders.buyerId, profiles.id))
    .where(eq(reviews.shopId, shopId))
    .orderBy(reviews.createdAt);

  return Response.json(shopReviews, { headers: NO_STORE });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ shopId: string }> },
) {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return jsonError("Not authenticated.", 401);

  const { shopId } = await params;
  if (!isUuid(shopId)) return jsonError("Invalid shop id.");

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const ratingRaw = body.rating;
  const rating = typeof ratingRaw === "number" ? ratingRaw : Number(ratingRaw);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return jsonError("Rating must be an integer between 1 and 5.");
  }

  const db = getDb();

  // Verify the shop exists.
  const shop = await db
    .select({ id: shops.id })
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1);

  if (shop.length === 0) return jsonError("Shop not found", 404);

  // Reviews are allowed only after an in-person pickup with matching 6-digit codes.
  const orderId = await getVerifiedPickupOrder({ buyerId, shopId });
  if (!orderId) {
    return jsonError("Verify your in-person pickup before leaving a review.", 403);
  }

  const [existing] = await db
    .select({ id: reviews.id })
    .from(reviews)
    .where(eq(reviews.orderId, orderId))
    .limit(1);
  if (existing) return jsonError("You already reviewed this pickup.", 409);

  const [review] = await db
    .insert(reviews)
    .values({
      orderId,
      shopId,
      rating,
    })
    .returning({
      id: reviews.id,
      rating: reviews.rating,
      createdAt: reviews.createdAt,
    });

  if (!review) return jsonError("Failed to create review.", 500);

  return Response.json(review, { status: 201, headers: NO_STORE });
}
