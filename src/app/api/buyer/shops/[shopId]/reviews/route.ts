import { getDb } from "@/db";
import { reviews, orders, shops, profiles } from "@/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

/** Resolves the current buyer id (first profile, placeholder until auth). */
async function getCurrentBuyerId(): Promise<string | null> {
  const db = getDb();
  const profile = await db
    .select({ id: profiles.id })
    .from(profiles)
    .limit(1);
  return profile.length > 0 ? profile[0].id : null;
}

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
  if (!buyerId) return jsonError("Buyer not found", 404);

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

  // Find a completed order for this buyer at this shop that hasn't been reviewed yet.
  const order = await db
    .select({
      id: orders.id,
      reviewId: reviews.id,
    })
    .from(orders)
    .leftJoin(reviews, eq(orders.id, reviews.orderId))
    .where(
      and(
        eq(orders.buyerId, buyerId),
        eq(orders.shopId, shopId),
        eq(orders.status, "completed"),
        isNull(reviews.id),
      ),
    )
    .limit(1);

  if (order.length === 0) {
    return jsonError(
      "No completed, unreviewed order found for this shop.",
      400,
    );
  }

  const [review] = await db
    .insert(reviews)
    .values({
      orderId: order[0].id,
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
