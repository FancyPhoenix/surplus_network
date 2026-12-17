/**
 * Temporary demo data for the buyer shop profile.
 * Replace this module with shop/listings queries once the backend APIs are ready.
 */

import { categoryLabel, isSoldOut } from "@/lib/buyer/food";
import { foodListings, shops, type FoodListing } from "@/lib/buyer/mock-data";
import { formatDistance } from "@/lib/format";

const demoShopDetails: Record<
  string,
  { approved: boolean; mealsRescued: number }
> = {
  "shwe-bakery": { approved: true, mealsRescued: 186 },
};

export type DemoShopProfile = {
  id: string;
  name: string;
  category: string;
  approved: boolean;
  mealsRescued: number;
  address: string;
  distance: string;
  listings: FoodListing[];
};

/** Shop IDs with enough demo data to render a profile. */
export const demoShopIds = Object.keys(demoShopDetails);

export function getDemoShopProfile(
  shopId: string,
): DemoShopProfile | undefined {
  const shop = shops[shopId];
  const details = demoShopDetails[shopId];

  if (!shop || !details) return undefined;

  const listings = foodListings.filter(
    (listing) => listing.shopId === shopId && !isSoldOut(listing),
  );

  return {
    id: shop.id,
    name: shop.name,
    category: categoryLabel(shop.category),
    approved: details.approved,
    mealsRescued: details.mealsRescued,
    address: shop.address,
    distance: formatDistance(listings[0]?.distanceMeters ?? 350),
    listings,
  };
}
