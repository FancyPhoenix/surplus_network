import type { ShopTypeSlug } from "./shop";

export { shopTypes, SHOP_PHOTO_ACCEPT, isShopPhoto, isShopType } from "./shop";
export type { ShopTypeSlug } from "./shop";

export type EditShopDetailsState = {
  status: "idle" | "submitted" | "error";
  field?: "shopName" | "shopType" | "address" | "shopPhoto" | "phone";
  message?: string;
};

export const initialEditShopDetailsState: EditShopDetailsState = { status: "idle" };

/** Example values from the Figma "Seller · Edit shop details" screens. */
export const editShopDetailsDemo = {
  shopName: "Shwe Bakery",
  shopType: "bakery" as ShopTypeSlug,
  address: "No. 12, Hanthawaddy Road, Sanchaung Township, Yangon",
  phone: "9 7xx xxx 654",
  photoLabel: "Shop photo",
};

export type EditShopDetailsInput = {
  shopName: string;
  shopType: ShopTypeSlug;
  address: string;
  phone: string;
  photoName?: string;
};

type EditShopDetailsResult = { ok: true } | { ok: false; message: string };

/**
 * Placeholder backend for editing shop details.
 *
 * TODO: PATCH the signed-in shop and upload a new photo only when changed.
 * Name/photo changes may require admin review; the UI copy already reflects this.
 */
export async function saveShopDetails(
  input: EditShopDetailsInput,
): Promise<EditShopDetailsResult> {
  void input;
  return { ok: true };
}
