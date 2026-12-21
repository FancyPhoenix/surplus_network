import { getShopOwnerHome, type SellerListing } from "./shop-owner-home";

/** Copy and listing details for the Figma "Seller · Mark sold out (confirm)" dialog. */
export type SellerMarkSoldOut = {
  id: string;
  name: string;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
};

/**
 * Looks up the listing named in the confirmation dialog. The whole example
 * flow reads from the seller home boundary so every visible "Mark sold out"
 * button resolves; replace this with a listings API lookup when available.
 */
export async function getListingForMarkSoldOut(
  id: string,
): Promise<SellerMarkSoldOut | null> {
  const home = await getShopOwnerHome();
  const candidates = [home.attentionListing, ...home.liveListings].filter(
    (listing): listing is SellerListing => Boolean(listing),
  );
  const listing = candidates.find((item) => item.id === id);
  if (!listing) return null;

  return {
    id: listing.id,
    name: listing.name,
    title: "Mark as sold out?",
    description: `“${listing.name}” will show as sold out to buyers right away and leave the feed in 5 minutes.`,
    cancelLabel: "Cancel",
    confirmLabel: "Mark sold out",
  };
}
