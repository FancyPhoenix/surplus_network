/*
 * Placeholder data for the buyer screens, based on the Figma designs.
 * Shop addresses and allergens beyond the ones shown in Figma are made up.
 * Replace with database queries once the food and shop tables exist.
 */

export const currentBuyer = {
  name: "Thura Htet",
  email: "thura.htet@gmail.com",
  initials: "TH",
  locationName: "Sanchaung, Yangon",
  locationUpdatedLabel: "Last updated 2 min ago",
  mealsRescuedThisMonth: 12,
  savedThisMonthKyats: 14600,
};

export type FoodCategory =
  | "bakery"
  | "restaurant"
  | "grocery"
  | "tea-shop"
  | "cake-shop"
  | "other";

export const foodCategories: { slug: FoodCategory; label: string }[] = [
  { slug: "bakery", label: "Bakery" },
  { slug: "restaurant", label: "Restaurant" },
  { slug: "grocery", label: "Grocery" },
  { slug: "tea-shop", label: "Tea shop" },
  { slug: "cake-shop", label: "Cake shop" },
  // Catch-all for shops that fit none of the categories above.
  { slug: "other", label: "Other" },
];

export type Shop = {
  id: string;
  name: string;
  category: FoodCategory;
  address: string;
};

export const shops: Record<string, Shop> = {
  "shwe-bakery": {
    id: "shwe-bakery",
    name: "Shwe Bakery",
    category: "bakery",
    address: "No. 12, Hanthawaddy Road, Sanchaung Township, Yangon",
  },
  "golden-tea-house": {
    id: "golden-tea-house",
    name: "Golden Tea House",
    category: "tea-shop",
    address: "No. 45, Baho Road, Sanchaung Township, Yangon",
  },
  "daw-myas-kitchen": {
    id: "daw-myas-kitchen",
    name: "Daw Mya’s Kitchen",
    category: "restaurant",
    address: "No. 8, Shin Saw Pu Road, Sanchaung Township, Yangon",
  },
  "happy-mart": {
    id: "happy-mart",
    name: "Happy Mart",
    category: "grocery",
    address: "No. 120, Bargayar Road, Sanchaung Township, Yangon",
  },
  "fresh-mart-mini": {
    id: "fresh-mart-mini",
    name: "Fresh Mart Mini",
    category: "grocery",
    address: "No. 3, Pyay Road, Kamayut Township, Yangon",
  },
  "sweet-corner-cakes": {
    id: "sweet-corner-cakes",
    name: "Sweet Corner Cakes",
    category: "cake-shop",
    address: "No. 27, Dhammazedi Road, Bahan Township, Yangon",
  },
  "ko-zaw-fruit-stall": {
    id: "ko-zaw-fruit-stall",
    name: "Ko Zaw Fruit Stall",
    category: "other",
    address: "No. 64, Kyun Taw Road, Sanchaung Township, Yangon",
  },
};

export type FoodShop = {
  name: string;
  category: string;
  address: string;
};

export type FoodListing = {
  id: string;
  shopId: keyof typeof shops;
  distanceMeters: number;
  name: string;
  /** Prices in kyats. Both are null for free food. */
  price: number | null;
  originalPrice: number | null;
  quantityLeft: number;
  pickupUntil: string;
  updatedLabel: string;
  /** Written by the shop. Empty when the shop listed none. */
  allergens: string[];
  /** Set once the last item is taken. */
  soldOutAt: string | null;
  /** Attached by the DB loaders so cards and detail pages can show the shop. */
  shop?: FoodShop;
};

export const foodListings: FoodListing[] = [
  {
    id: "chicken-puff-box",
    shopId: "shwe-bakery",
    distanceMeters: 350,
    name: "Chicken puff pastry box (4 pcs)",
    price: 1500,
    originalPrice: 3500,
    quantityLeft: 3,
    pickupUntil: "8:30 PM",
    updatedLabel: "Updated 2 min ago",
    allergens: ["wheat", "egg", "milk"],
    soldOutAt: null,
  },
  {
    id: "mohinga-samosa-set",
    shopId: "golden-tea-house",
    distanceMeters: 600,
    name: "Mohinga + 2 samosas set",
    price: 1200,
    originalPrice: 2500,
    quantityLeft: 1,
    pickupUntil: "7:00 PM",
    updatedLabel: "Updated just now",
    allergens: ["fish", "wheat"],
    soldOutAt: null,
  },
  {
    id: "rice-chicken-curry",
    shopId: "daw-myas-kitchen",
    distanceMeters: 750,
    name: "Rice + chicken curry set",
    price: 1800,
    originalPrice: 3500,
    quantityLeft: 2,
    pickupUntil: "8:00 PM",
    updatedLabel: "Updated 4 min ago",
    allergens: [],
    soldOutAt: null,
  },
  {
    id: "bread-pastry-bag",
    shopId: "happy-mart",
    distanceMeters: 900,
    name: "Bread & pastry bag",
    price: 1000,
    originalPrice: 2400,
    quantityLeft: 5,
    pickupUntil: "9:00 PM",
    updatedLabel: "Updated 7 min ago",
    allergens: ["wheat", "egg", "milk"],
    soldOutAt: null,
  },
  {
    id: "mixed-vegetable-bag",
    shopId: "fresh-mart-mini",
    distanceMeters: 1200,
    name: "Mixed vegetable bag (1 kg)",
    price: 800,
    originalPrice: 2000,
    quantityLeft: 8,
    pickupUntil: "9:00 PM",
    updatedLabel: "Updated 10 min ago",
    allergens: [],
    soldOutAt: null,
  },
  {
    id: "butter-cake-slices",
    shopId: "sweet-corner-cakes",
    distanceMeters: 1500,
    name: "Butter cake slices",
    price: 900,
    originalPrice: 2000,
    quantityLeft: 9,
    pickupUntil: "9:00 PM",
    updatedLabel: "Updated 12 min ago",
    allergens: ["wheat", "egg", "milk"],
    soldOutAt: null,
  },
  {
    id: "ripe-banana-bunch",
    shopId: "ko-zaw-fruit-stall",
    distanceMeters: 1100,
    name: "Ripe banana bunch",
    price: 700,
    originalPrice: 1500,
    quantityLeft: 4,
    pickupUntil: "8:00 PM",
    updatedLabel: "Updated 9 min ago",
    allergens: [],
    soldOutAt: null,
  },
  {
    id: "day-old-bread",
    shopId: "shwe-bakery",
    distanceMeters: 350,
    name: "Day-old bread loaves (3 pcs)",
    price: null,
    originalPrice: null,
    quantityLeft: 2,
    pickupUntil: "7:30 PM",
    updatedLabel: "Updated 1 min ago",
    allergens: ["wheat"],
    soldOutAt: null,
  },
  {
    id: "bananas-papaya",
    shopId: "happy-mart",
    distanceMeters: 900,
    name: "Ripe bananas & papaya",
    price: null,
    originalPrice: null,
    quantityLeft: 6,
    pickupUntil: "8:00 PM",
    updatedLabel: "Updated 6 min ago",
    allergens: [],
    soldOutAt: null,
  },
  {
    id: "tea-leaf-salad",
    shopId: "golden-tea-house",
    distanceMeters: 600,
    name: "Tea-leaf salad portions",
    price: null,
    originalPrice: null,
    quantityLeft: 0,
    pickupUntil: "7:00 PM",
    updatedLabel: "Updated just now",
    allergens: ["peanuts", "sesame"],
    soldOutAt: "6:41 PM",
  },
];
