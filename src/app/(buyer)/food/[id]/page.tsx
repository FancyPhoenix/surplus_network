import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FoodCard } from "@/components/buyer/food-card";
import {
  DesktopBackLink,
  DirectionsBar,
  FoodInfoCard,
  FoodPhoto,
  LiveStatusCard,
  MutedFoodInfoCard,
  PayNote,
  ReportLink,
  ShopCard,
  SoldOutBanner,
  ViewShopButton,
} from "@/components/buyer/food-detail/food-detail";
import { PickupReviewForm } from "@/components/buyer/food-detail/pickup-review-form";
import { PickupVerificationCard } from "@/components/buyer/food-detail/pickup-verification-card";
import { getDb } from "@/db";
import { reviews } from "@/db/schema";
import { eq } from "drizzle-orm";
import { findSoldOutFoodById, findSimilarFood, isSoldOut } from "@/lib/buyer/food";
import { getCurrentBuyerCoordinates, getCurrentBuyerId } from "@/lib/buyer/context";
import { getBuyerPickupState, getVerifiedPickupForListing } from "@/lib/pickup";

export async function generateMetadata({
  params,
}: PageProps<"/food/[id]">): Promise<Metadata> {
  // Same arguments as the page below, so both share one read.
  const coords = (await getCurrentBuyerCoordinates()) ?? undefined;
  const listing = await findSoldOutFoodById((await params).id, coords);
  return {
    title: `${listing ? listing.name : "Food not found"} | Surplus Network`,
  };
}

export default async function FoodDetailPage({
  params,
}: PageProps<"/food/[id]">) {
  const paramsResolved = await params;
  const id = paramsResolved.id;
  const buyerCoords = await getCurrentBuyerCoordinates();
  const coords = buyerCoords ?? undefined;
  const listing = await findSoldOutFoodById(id, coords);
  if (!listing) notFound();

  const buyerId = await getCurrentBuyerId();
  const pickupState = await getBuyerPickupState(id, buyerId);
  const verifiedPickup = pickupState.canReview
    ? await getVerifiedPickupForListing(id, buyerId!)
    : null;
  const alreadyReviewed = verifiedPickup
    ? (await getDb()
        .select({ id: reviews.id })
        .from(reviews)
        .where(eq(reviews.orderId, verifiedPickup.orderId))
        .limit(1)).length > 0
    : false;

  const pickupSection = (
    <>
      <PickupVerificationCard foodId={listing.id} state={pickupState} />
      {pickupState.canReview && !alreadyReviewed && (
        <PickupReviewForm foodId={listing.id} />
      )}
    </>
  );

  if (isSoldOut(listing) || listing.ended) {
    const similar = await findSimilarFood(listing.id, 3, coords);

    return (
      <div className="flex flex-col gap-4 lg:gap-5">
        <DesktopBackLink />

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-10">
          <FoodPhoto listing={listing} soldOut />
          <div className="flex min-w-0 flex-col gap-4 lg:flex-1">
            <SoldOutBanner listing={listing} />
            <MutedFoodInfoCard listing={listing} />
            <ViewShopButton />
            {pickupSection}
          </div>
        </div>

        {similar.length > 0 && (
          <section
            aria-labelledby="similar-food"
            className="flex flex-col gap-4 pt-2 lg:gap-6 lg:pt-5"
          >
            <div className="flex flex-col gap-0.5">
              <h2
                id="similar-food"
                className="text-title text-ink-900 lg:text-[1.375rem] lg:leading-7"
              >
                Similar food nearby
              </h2>
              <p className="text-caption font-medium text-ink-600 lg:text-body-sm">
                {coords ? "Still available · nearest first" : "Still available"}
              </p>
            </div>
            <ul className="grid gap-4 lg:grid-cols-3 lg:gap-6">
              {similar.map((other, index) => (
                // Mobile shows two suggestions, desktop a full row of three.
                <li key={other.id} className={index === 2 ? "max-lg:hidden" : undefined}>
                  <FoodCard listing={other} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <ReportLink
          foodId={listing.id}
          label="Report a problem with this post"
          className="pt-1 lg:hidden"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <DesktopBackLink />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-10">
        <FoodPhoto listing={listing} soldOut={false} />
        <div className="flex min-w-0 flex-col gap-3.5 lg:flex-1 lg:gap-4">
          <FoodInfoCard listing={listing} />
          <LiveStatusCard listing={listing} />
          <ShopCard listing={listing} />
          <PayNote listing={listing} />
          {pickupSection}
          <DirectionsBar listing={listing} />
          <ReportLink foodId={listing.id} label="Report this post" />
        </div>
      </div>
    </div>
  );
}
