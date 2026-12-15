import type { ShopListItem } from "@/types/buyer";

/**
 * Example data for UI preview only.
 * Replace by passing real backend data into <ShopsPageView />.
 */
export const exampleShopList: ShopListItem[] = [
  {
    id: "shop_shwe_bakery",
    slug: "shwe-bakery",
    name: "Shwe Bakery",
    category: "Bakery",
    distanceLabel: "350 m",
    approved: true,
    availableItemsCount: 3,
  },
  {
    id: "shop_golden_tea_house",
    slug: "golden-tea-house",
    name: "Golden Tea House",
    category: "Tea shop",
    distanceLabel: "600 m",
    approved: true,
    availableItemsCount: 1,
  },
  {
    id: "shop_daw_mya_kitchen",
    slug: "daw-myas-kitchen",
    name: "Daw Mya’s Kitchen",
    category: "Restaurant",
    distanceLabel: "750 m",
    approved: true,
    availableItemsCount: 2,
  },
  {
    id: "shop_happy_mart",
    slug: "happy-mart",
    name: "Happy Mart",
    category: "Grocery",
    distanceLabel: "900 m",
    approved: true,
    availableItemsCount: 6,
  },
  {
    id: "shop_sweet_corner_cakes",
    slug: "sweet-corner-cakes",
    name: "Sweet Corner Cakes",
    category: "Bakery",
    distanceLabel: "1.1 km",
    approved: true,
    availableItemsCount: 2,
  },
  {
    id: "shop_green_leaf_deli",
    slug: "green-leaf-deli",
    name: "Green Leaf Deli",
    category: "Restaurant",
    distanceLabel: "1.3 km",
    approved: true,
    availableItemsCount: 4,
  },
];

export const exampleShopCategories = ["All", "Bakery", "Restaurant", "Grocery", "Tea shop"] as const;
