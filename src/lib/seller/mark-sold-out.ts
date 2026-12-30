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
};

/**
 * Looks up the listing named in the confirmation dialog, together with the
 * pickup code pair waiting at the counter. Marking sold out requires matching
 * the buyer's 6-digit code, so a listing without a buyer code can't be marked
 * sold out from this dialog.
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

  return {
    id: listing.id,
    name: listing.name,
    title: "Mark as sold out?",
    description: request
      ? `Enter the buyer’s 6-digit pickup code to confirm the handover. “${listing.name}” will show as sold out right away and leave the feed in 5 minutes.`
      : `Ask the buyer to generate a pickup code on the post first. You can then match codes here and mark “${listing.name}” sold out.`,
    cancelLabel: "Cancel",
    confirmLabel: "Confirm & mark sold out",
    shopToken: request?.shopToken ?? null,
    canVerifyPickup: Boolean(request),
  };
}
