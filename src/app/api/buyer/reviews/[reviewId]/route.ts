import { getDb } from "@/db";
import { reviews, orders, profiles } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import {
  isUuid,
  jsonError,
  readJsonObject,
} from "@/lib/api/validation";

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

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ reviewId: string }> },
) {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return jsonError("Buyer not found", 404);

  const { reviewId } = await params;
  if (!isUuid(reviewId)) return jsonError("Invalid review id.");

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const ratingRaw = body.rating;
  const rating =
    typeof ratingRaw === "number" ? ratingRaw : Number(ratingRaw);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return jsonError("Rating must be an integer between 1 and 5.");
  }

  const db = getDb();

  // Verify the review belongs to the current buyer through their order.
  const review = await db
    .select({
      id: reviews.id,
      buyerId: orders.buyerId,
    })
    .from(reviews)
    .innerJoin(orders, eq(reviews.orderId, orders.id))
    .where(and(eq(reviews.id, reviewId), eq(orders.buyerId, buyerId)))
    .limit(1);

  if (review.length === 0) return jsonError("Review not found", 404);

  const updated = await db
    .update(reviews)
    .set({ rating })
    .where(eq(reviews.id, reviewId))
    .returning({ id: reviews.id, rating: reviews.rating });

  if (updated.length === 0) return jsonError("Review not found", 404);

  return Response.json(updated[0], { headers: NO_STORE });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ reviewId: string }> },
) {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return jsonError("Buyer not found", 404);

  const { reviewId } = await params;
  if (!isUuid(reviewId)) return jsonError("Invalid review id.");

  const db = getDb();

  // Verify the review belongs to the current buyer through their order.
  const review = await db
    .select({
      id: reviews.id,
      buyerId: orders.buyerId,
    })
    .from(reviews)
    .innerJoin(orders, eq(reviews.orderId, orders.id))
    .where(and(eq(reviews.id, reviewId), eq(orders.buyerId, buyerId)))
    .limit(1);

  if (review.length === 0) return jsonError("Review not found", 404);

  const deleted = await db
    .delete(reviews)
    .where(eq(reviews.id, reviewId))
    .returning({ id: reviews.id });

  if (deleted.length === 0) return jsonError("Review not found", 404);

  return Response.json({ ok: true }, { headers: NO_STORE });
}
