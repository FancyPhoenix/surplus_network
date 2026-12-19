/** Shop types from the Figma "Register shop" chips. */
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

/** Photo constraints shared by the file input and the server action. */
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

/** Form state shared by the server action and the client form. */
export type RegisterShopState = {
  status: "idle" | "submitted" | "error";
  shopId?: string;
  field?: "shopName" | "shopType" | "address" | "shopPhoto" | "phone";
  message?: string;
};

export const initialRegisterShopState: RegisterShopState = { status: "idle" };

/** Example values from the design; real shop data will replace them later. */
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
  photoName: string;
  latitude?: number;
  longitude?: number;
};

type RegisterResult = { ok: true; shopId: string } | { ok: false; message: string };

/**
 * Placeholder backend for shop registration.
 *
 * Replace the body with the shops API call (and upload `photoName` to object
 * storage) once the backend is ready. The action and UI depend only on this
 * contract, so they need no changes then.
 */
export async function registerShop(input: RegisterShopInput): Promise<RegisterResult> {
  // TODO: POST the shop to the backend and store the photo and location.
  void input;

  return { ok: true, shopId: "demo-shop" };
}
