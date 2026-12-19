import type { AllergenSlug } from "./post-food";

export {
  allergenOptions,
  FOOD_PHOTO_ACCEPT,
  isAllergen,
  isFoodPhoto,
} from "./post-food";
export type { AllergenSlug } from "./post-food";

/** Form state shared by the free-food server action and client form. */
export type FreeFoodState = {
  status: "idle" | "submitted" | "error";
  listingId?: string;
  field?: "photo" | "name" | "safeToEat" | "quantity" | "pickupTime" | "allergens";
  message?: string;
};

export const initialFreeFoodState: FreeFoodState = { status: "idle" };

/** Example values from the design; real listing data will replace them later. */
export const postFreeFoodDemo = {
  name: "Day-old bread loaves (3 pcs)",
  quantity: 3,
  pickupTime: "Today, 8:30 PM",
  allergens: ["wheat", "egg", "milk"] as AllergenSlug[],
  descriptionPlaceholder: "e.g. Baked this morning, still crispy",
};

export type PostFreeFoodInput = {
  name: string;
  photoName: string;
  quantity: number;
  pickupTime: string;
  allergens: AllergenSlug[];
  safeToEat: boolean;
  otherAllergens?: string;
  description?: string;
};

type PostFreeFoodResult = { ok: true; listingId: string } | { ok: false; message: string };

/**
 * Placeholder backend for posting free food.
 *
 * TODO: upload the photo to object storage and POST the listing to the backend.
 * The server action and UI depend only on this contract, so they need no changes
 * once the API exists. Figma values remain example data until then.
 */
export async function postFreeFood(input: PostFreeFoodInput): Promise<PostFreeFoodResult> {
  void input;
  return { ok: true, listingId: "demo-listing" };
}
