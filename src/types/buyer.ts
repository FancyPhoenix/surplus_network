export type BuyerNavKey = "home" | "shops" | "profile";

export interface ShopProfile {
  id: string;
  slug: string;
  name: string;
  category: string;
  approved: boolean;
  rescuedMealsCount: number;
  address: string;
  distanceLabel: string;
  directionsUrl?: string;
}

export interface FoodListing {
  id: string;
  shopName: string;
  title: string;
  price: string;
  originalPrice?: string;
  discountLabel?: string;
  distanceLabel: string;
  quantityLeft: number;
  pickupUntil: string;
  updatedLabel: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface ShopListItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  distanceLabel: string;
  approved: boolean;
  availableItemsCount: number;
  imageUrl?: string;
  imageAlt?: string;
}
