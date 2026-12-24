/**
 * Client-safe form contracts shared by the seller UI and server actions.
 *
 * This module must not import the database. Server-only functions live next to
 * it in `post-food.ts`, `shop.ts`, `edit-food.ts`, and `edit-shop-details.ts`.
 */

/** Allergen chips shared by the "Post food" and "Edit food" forms. */
export const allergenOptions = [
  { slug: "wheat", label: "Wheat" },
  { slug: "egg", label: "Egg" },
  { slug: "milk", label: "Milk" },
  { slug: "fish", label: "Fish" },
  { slug: "peanut", label: "Peanut" },
  { slug: "soy", label: "Soy" },
  { slug: "none", label: "None known" },
] as const;

export type AllergenSlug = (typeof allergenOptions)[number]["slug"];
export type SellingType = "discount" | "free";

export function isAllergen(value: unknown): value is AllergenSlug {
  return allergenOptions.some((allergen) => allergen.slug === value);
}

/** Photo constraints shared by the file input and the server action. */
const FOOD_PHOTO_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"] as const;
const FOOD_PHOTO_EXTENSIONS = [".jpg", ".jpeg", ".jpe", ".png", ".webp"] as const;

export const FOOD_PHOTO_ACCEPT = [...FOOD_PHOTO_MIME_TYPES, ...FOOD_PHOTO_EXTENSIONS].join(",");
export const FOOD_PHOTO_MAX_BYTES = 4 * 1024 * 1024;

const foodPhotoMimeTypes: ReadonlySet<string> = new Set(FOOD_PHOTO_MIME_TYPES);

export function isFoodPhoto(file: File): boolean {
  if (file.size === 0 || file.size > FOOD_PHOTO_MAX_BYTES) return false;
  const extension = file.name.toLowerCase().match(/\.[^.]+$/)?.[0] ?? "";
  if (foodPhotoMimeTypes.has(file.type.toLowerCase())) return true;
  return file.type === "" && (FOOD_PHOTO_EXTENSIONS as readonly string[]).includes(extension);
}

/** Form state shared by the server action and the client form. */
export type PostFoodState = {
  status: "idle" | "submitted" | "error";
  listingId?: string;
  kind?: SellingType;
  field?:
    | "photo"
    | "name"
    | "normalPrice"
    | "yourPrice"
    | "safeToEat"
    | "quantity"
    | "pickupTime"
    | "allergens";
  message?: string;
};

export const initialPostFoodState: PostFoodState = { status: "idle" };

/** Example values from the two "Post food" screens. */
export const postFoodDemo = {
  discount: {
    name: "Chicken puff pastry box (4 pcs)",
    normalPrice: "3,500",
    yourPrice: "1,500",
    quantity: 4,
    quantityLabel: "Boxes available",
  },
  free: {
    name: "Day-old bread loaves (3 pcs)",
    quantity: 3,
    quantityLabel: "Loaves available",
  },
  pickupTime: "Today, 8:30 PM",
  allergens: ["wheat", "egg", "milk"] as AllergenSlug[],
  descriptionPlaceholder: "e.g. Baked this morning, still crispy",
};

/** Digits only, so comma-formatted prices can be used in calculations. */
export function parseKs(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits === "" ? 0 : Number(digits);
}

export function formatKs(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits === "" ? "" : Number(digits).toLocaleString("en-US");
}

/** The live savings pill shown under the two discount price inputs. */
export function discountSummary(normalPrice: string, yourPrice: string): string | null {
  const normal = parseKs(normalPrice);
  const price = parseKs(yourPrice);
  if (normal <= 0 || price <= 0 || price >= normal) return null;

  const percent = Math.round(((normal - price) / normal) * 100);
  const saved = (normal - price).toLocaleString("en-US");
  return `${percent}% off — buyers save ${saved} Ks`;
}

export type PostFoodInput = {
  shopId: string;
  kind: SellingType;
  name: string;
  /** Uploaded to object storage by the backend. */
  photo: File;
  quantity: number;
  quantityLabel: string;
  pickupTime: string;
  allergens: AllergenSlug[];
  normalPrice?: number;
  yourPrice?: number;
  safeToEat?: boolean;
  otherAllergens?: string;
  description?: string;
};

/** Shop types from the "Register shop" chips. */
export const shopTypes = [
  { slug: "bakery", label: "Bakery" },
  { slug: "restaurant", label: "Restaurant" },
  { slug: "mini-mart", label: "Mini mart" },
  { slug: "tea-shop", label: "Tea shop" },
  { slug: "cake-shop", label: "Cake shop" },
  { slug: "market-seller", label: "Market seller" },
  { slug: "other", label: "Other" },
] as const;

export type ShopTypeSlug = (typeof shopTypes)[number]["slug"];

const SHOP_PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;
const SHOP_PHOTO_EXTENSIONS = [".jpg", ".jpeg", ".jpe", ".png", ".webp"] as const;

export const SHOP_PHOTO_ACCEPT = [
  ...SHOP_PHOTO_MIME_TYPES,
  ...SHOP_PHOTO_EXTENSIONS,
].join(",");
export const SHOP_PHOTO_MAX_BYTES = 4 * 1024 * 1024;

const shopPhotoMimeTypes: ReadonlySet<string> = new Set(SHOP_PHOTO_MIME_TYPES);
const shopPhotoExtensions: readonly string[] = SHOP_PHOTO_EXTENSIONS;

export function isShopPhoto(file: File): boolean {
  if (file.size === 0 || file.size > SHOP_PHOTO_MAX_BYTES) return false;

  const extension = file.name.toLowerCase().match(/\.[^.]+$/)?.[0] ?? "";
  if (shopPhotoMimeTypes.has(file.type.toLowerCase())) return true;

  // Some browsers leave type empty; allow the extension only in that case.
  return file.type === "" && shopPhotoExtensions.includes(extension);
}

export function isShopType(value: unknown): value is ShopTypeSlug {
  return shopTypes.some((type) => type.slug === value);
}

export type RegisterShopState = {
  status: "idle" | "submitted" | "error";
  shopId?: string;
  field?: "shopName" | "shopType" | "address" | "shopPhoto" | "phone";
  message?: string;
};

export const initialRegisterShopState: RegisterShopState = { status: "idle" };

export const registerShopDemo = {
  shopName: "Shwe Bakery",
  address: "No. 12, Hanthawaddy Road, Sanchaung Township, Yangon",
  phonePlaceholder: "9 xxx xxx xxx",
};

export type RegisterShopInput = {
  shopName: string;
  shopType: ShopTypeSlug;
  address: string;
  phone: string;
  photo?: File;
  latitude?: number;
  longitude?: number;
};

/** One listing, shaped for the "Edit food" form. */
export type SellerEditFood = {
  id: string;
  /** Signed URL of the current cover photo; null when there is none yet. */
  photoUrl: string | null;
  shopName: string;
  approvalLabel: string;
  statusLine: string;
  name: string;
  kind: SellingType;
  normalPrice: string;
  yourPrice: string;
  quantity: number;
  quantityLabel: string;
  pickupTime: string;
  allergens: AllergenSlug[];
  otherAllergens: string;
  description: string;
  safeToEat: boolean;
};

export type EditFoodState = {
  status: "idle" | "saved" | "error";
  listingId?: string;
  kind?: SellingType;
  field?:
    | "photo"
    | "name"
    | "normalPrice"
    | "yourPrice"
    | "safeToEat"
    | "quantity"
    | "pickupTime"
    | "allergens";
  message?: string;
};

export const initialEditFoodState: EditFoodState = { status: "idle" };

export type EditFoodInput = {
  id: string;
  kind: SellingType;
  name: string;
  /** A new photo replaces the listing's cover photo. */
  photo?: File;
  normalPrice?: number;
  yourPrice?: number;
  safeToEat?: boolean;
  quantity: number;
  quantityLabel: string;
  pickupTime: string;
  allergens: AllergenSlug[];
  otherAllergens?: string;
  description?: string;
};

export type EditShopDetailsState = {
  status: "idle" | "submitted" | "error";
  field?: "shopName" | "shopType" | "address" | "shopPhoto" | "phone";
  message?: string;
};

export const initialEditShopDetailsState: EditShopDetailsState = { status: "idle" };

/** The current shop's saved details, to start the edit form with. */
export type ShopDetailsForEdit = {
  shopName: string;
  shopType: ShopTypeSlug;
  address: string;
  phone: string;
  /** Signed URL of the current photo; null when there is none yet. */
  photoUrl: string | null;
};

export const editShopDetailsDemo = {
  shopName: "Shwe Bakery",
  shopType: "bakery" as ShopTypeSlug,
  address: "No. 12, Hanthawaddy Road, Sanchaung Township, Yangon",
  phone: "9 7xx xxx 654",
  photoLabel: "Shop photo",
};

export type EditShopDetailsInput = {
  shopId: string;
  shopName: string;
  shopType: ShopTypeSlug;
  address: string;
  phone: string;
  /** A new photo replaces the shop's photo. */
  photo?: File;
};
