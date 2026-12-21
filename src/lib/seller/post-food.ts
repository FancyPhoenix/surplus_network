/** Allergen chips shared by the Figma "Seller · Post food" forms. */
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

/**
 * Example values from the two Figma "Post food" screens. The toggle swaps the
 * discount and free examples; real listing data will replace them later.
 */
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

/** Digits only, so comma-formatted Figma prices can be used in calculations. */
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
  kind: SellingType;
  name: string;
  photoName: string;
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

type PostFoodResult = { ok: true; listingId: string } | { ok: false; message: string };

/**
 * Placeholder backend for posting food in either mode.
 *
 * TODO: upload the photo to object storage and POST the listing to the backend.
 * The server action and UI depend only on this contract, so they need no changes
 * once the API exists. Figma values remain example data until then.
 */
export async function postFood(input: PostFoodInput): Promise<PostFoodResult> {
  void input;
  return { ok: true, listingId: "demo-listing" };
}
