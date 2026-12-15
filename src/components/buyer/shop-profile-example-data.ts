import type { FoodListing, ShopProfile } from "@/types/buyer";

/**
 * Example data for UI preview only.
 * Replace by passing real backend data into <ShopProfileView />.
 */
export const exampleShop: ShopProfile = {
  id: "shop_shwe_bakery",
  slug: "shwe-bakery",
  name: "Shwe Bakery",
  category: "Bakery",
  approved: true,
  rescuedMealsCount: 186,
  address: "No. 12, Hanthawaddy Road, Sanchaung Township, Yangon",
  distanceLabel: "350 m",
  directionsUrl: "https://www.google.com/maps/search/?api=1&query=Shwe+Bakery+Sanchaung+Yangon",
};

export const exampleShopListings: FoodListing[] = [
  {
    id: "listing_1",
    shopName: "Shwe Bakery",
    title: "Chicken puff pastry box (4 pcs)",
    price: "1,500 Ks",
    originalPrice: "3,500 Ks",
    discountLabel: "-57%",
    distanceLabel: "350 m",
    quantityLeft: 3,
    pickupUntil: "8:30 PM",
    updatedLabel: "Updated 2 min ago",
  },
  {
    id: "listing_2",
    shopName: "Shwe Bakery",
    title: "Butter croissant pack (3 pcs)",
    price: "2,000 Ks",
    originalPrice: "4,000 Ks",
    discountLabel: "-50%",
    distanceLabel: "350 m",
    quantityLeft: 2,
    pickupUntil: "8:30 PM",
    updatedLabel: "Updated 5 min ago",
  },
];
