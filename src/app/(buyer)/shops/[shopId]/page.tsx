import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopProfile } from "@/components/buyer/shop-profile";
import { shopRepository } from "@/lib/buyer/shops";
import { getCurrentBuyerCoordinates } from "@/lib/buyer/context";
import { getDb } from "@/db";
import { reviews, orders, profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid } from "@/lib/api/validation";

type Props = PageProps<"/shops/[shopId]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { shopId } = await params;
  const buyerCoords = await getCurrentBuyerCoordinates();
  const shop = await shopRepository.getProfile(shopId, buyerCoords ?? undefined);

  return {
    title: shop
      ? `${shop.name} | Surplus Network`
      : "Shop not found | Surplus Network",
  };
}

export default async function ShopProfilePage({ params }: Props) {
  const { shopId } = await params;
  const buyerCoords = await getCurrentBuyerCoordinates();
  const shop = await shopRepository.getProfile(shopId, buyerCoords ?? undefined);

  if (!shop) {
    notFound();
  }

  let shopReviews: Array<{
    id: string;
    rating: number;
    createdAt: Date;
    buyer: { id: string; displayName: string };
  }> = [];

  if (isUuid(shopId)) {
    const db = getDb();
    shopReviews = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        createdAt: reviews.createdAt,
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
  }

  return (
    <>
      <ShopProfile shop={shop} />
      {shopReviews.length > 0 && (
        <section className="mt-8 flex flex-col gap-4">
          <h2 className="text-title font-extrabold text-ink-900">
            Shop Reviews ({shopReviews.length})
          </h2>
          <ul className="grid gap-3 lg:grid-cols-3 lg:gap-6">
            {shopReviews.map((review) => (
              <li
                key={review.id}
                className="flex flex-col gap-1.5 rounded-card border border-ink-200 bg-white p-3 shadow-card"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-caption font-medium text-ink-600">
                    {review.buyer.displayName}
                  </span>
                  <div className="flex text-warn-700">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`size-4 ${star <= review.rating ? "★" : "☆"}`}
                      />
                    ))}
                  </div>
                </div>
                <time className="text-micro text-ink-400">
                  {new Date(review.createdAt).toLocaleDateString()}
                </time>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
