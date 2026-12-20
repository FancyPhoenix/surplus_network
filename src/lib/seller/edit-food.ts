import {
  formatKs,
  parseKs,
  postFoodDemo,
  type AllergenSlug,
  type SellingType,
} from "./post-food";
import { getShopOwnerHome, type SellerListing } from "./shop-owner-home";

export {
  allergenOptions,
  FOOD_PHOTO_ACCEPT,
  formatKs,
  isAllergen,
  isFoodPhoto,
  postFoodDemo,
} from "./post-food";
export type { AllergenSlug, SellingType } from "./post-food";

/** One listing, shaped for the Figma "Seller · Edit food" form. */
export type SellerEditFood = {
  id: string;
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

const editFoodNames: Record<string, string> = {
  "chicken-puff-pastry-box": postFoodDemo.discount.name,
};

function statusLineFor(listing: SellerListing): string {
  const status =
    listing.status === "live"
      ? "Live now"
      : listing.statusLabel === "Last one"
        ? "Last one"
        : listing.statusLabel;
  return `${status} · ${listing.quantity} left · ${listing.updatedLabel}`;
}

function pickupTimeFor(listing: SellerListing): string {
  return listing.pickupUntil.replace(/^Pick up until\s*/i, "Today, ");
}

/**
 * Looks up a seller listing for the edit screen. Real data should come from a
 * listings API keyed by id; this reads the same example boundary as the home
 * screen so every visible "Edit" button resolves.
 */
export async function getSellerFoodForEdit(id: string): Promise<SellerEditFood | null> {
  const home = await getShopOwnerHome();
  const candidates = [home.attentionListing, ...home.liveListings].filter(
    (listing): listing is SellerListing => Boolean(listing),
  );
  const listing = candidates.find((item) => item.id === id);
  if (!listing) return null;

  const normalPrice = formatKs(listing.originalPriceLabel ?? "");
  const yourPrice = formatKs(listing.priceLabel ?? "");

  return {
    id: listing.id,
    shopName: home.shopName,
    approvalLabel: home.approvalLabel,
    statusLine: statusLineFor(listing),
    name: editFoodNames[listing.id] ?? listing.name,
    kind: listing.kind,
    normalPrice: listing.kind === "discount" ? normalPrice : "",
    yourPrice: listing.kind === "discount" ? yourPrice : "",
    quantity: listing.quantity,
    quantityLabel: postFoodDemo[listing.kind].quantityLabel,
    pickupTime: pickupTimeFor(listing),
    allergens: [...postFoodDemo.allergens],
    otherAllergens: "",
    description: "",
    safeToEat: listing.kind === "free",
  };
}

export type EditFoodInput = {
  id: string;
  kind: SellingType;
  name: string;
  photoName?: string;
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

type EditFoodResult = { ok: true } | { ok: false; message: string };

/** Placeholder backend for editing a listing. */
export async function saveFoodEdit(input: EditFoodInput): Promise<EditFoodResult> {
  void input;
  // TODO: PATCH /api/seller/listings/:id and upload a new photo only when changed.
  return { ok: true };
}

/** Placeholder backend for deleting a listing. */
export async function deleteFoodListing(id: string): Promise<EditFoodResult> {
  void id;
  // TODO: DELETE /api/seller/listings/:id.
  return { ok: true };
}

/** Digits only, used by the server action when validating prices. */
export { parseKs };
