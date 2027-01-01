import { getCurrentShopId } from "./context";
import { getShopPickupRequests } from "@/lib/pickup";
import { getShopOwnerHome, type SellerListing } from "./shop-owner-home";

/** Copy and listing details for the Figma "Seller · Mark sold out (confirm)" dialog. */
export type SellerMarkSoldOut = {
  id: string;
  name: string;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  /** The shop's own 6-digit code for the waiting buyer, when one exists. */
  shopToken: string | null;
  /** True only while an unconfirmed buyer pickup code can be entered. */
  canVerifyPickup: boolean;
  /** How many items are still available to record as collected. */
  quantityLeft: number;
};

/**
 * Looks up the listing named in the confirmation dialog, together with the
 * pickup code pair waiting at the counter. Confirming a pickup requires
 * matching the buyer's 6-digit code, so a listing without a buyer code can't be
 * confirmed from this dialog.
 */
export async function getListingForMarkSoldOut(
  id: string,
): Promise<SellerMarkSoldOut | null> {
  const [home, shopId] = await Promise.all([getShopOwnerHome(), getCurrentShopId()]);
  const candidates = [home.attentionListing, ...home.liveListings].filter(
    (listing): listing is SellerListing => Boolean(listing),
  );
  const listing = candidates.find((item) => item.id === id);
  if (!listing) return null;

  const requests = shopId ? await getShopPickupRequests(shopId) : [];
  const request = requests.find((r) => r.listingId === id && r.canMarkSoldOut);
  const soldOutCondition =
    request?.quantityLeft === 1
      ? "the last remaining item is gone"
      : `all ${request?.quantityLeft ?? 0} remaining items are gone`;

  return {
    id: listing.id,
    name: listing.name,
    title: "Confirm pickup?",
    description: request
      ? `Enter the buyer’s 6-digit pickup code and how many items they collected. “${listing.name}” sells out only when ${soldOutCondition}.`
      : `Ask the buyer to generate a pickup code on the post first. You can then match codes here to confirm the pickup.`,
    cancelLabel: "Cancel",
    confirmLabel: "Confirm pickup",
    shopToken: request?.shopToken ?? null,
    canVerifyPickup: Boolean(request),
    quantityLeft: request?.quantityLeft ?? 0,
  };
}
