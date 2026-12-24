import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { getCurrentShopId } from "./context";
import { getSellerProfile, type SellerProfile } from "./profile";
import { reverseGeocodeLabel } from "@/lib/buyer/location-label";

export type SellerShopLocation = {
  shopName: string;
  approvalLabel: string;
  saved: boolean;
  /** Area name for the saved spot, e.g. "Sanchaung, Yangon"; never the raw coordinates. */
  placeLabel: string | null;
  setOnLabel: string;
  buttonLabel: string;
  note: string;
};

export type SellerTermsSection = {
  title: string;
  body: string;
};

export type SellerTerms = {
  shopName: string;
  approvalLabel: string;
  lastUpdatedLabel: string;
  sections: SellerTermsSection[];
  note: string;
};

export type SellerProfilePageData = SellerProfile;

/**
 * Example data for seller profile subpages.
 *
 * TODO: replace with real shop location and legal-content sources.
 */
export async function getSellerShopLocation(): Promise<SellerShopLocation> {
  const profile = await getSellerProfile();
  const shopId = await getCurrentShopId();

  let saved = false;
  let placeLabel: string | null = null;
  let setOnLabel = "Not set yet";

  if (shopId) {
    const db = getDb();
    const shop = await db
      .select({ latitude: shops.latitude, longitude: shops.longitude, updatedAt: shops.updatedAt })
      .from(shops)
      .where(eq(shops.id, shopId))
      .limit(1);

    const row = shop[0];
    if (row?.latitude !== null && row?.longitude !== null) {
      saved = true;
      placeLabel = await reverseGeocodeLabel(Number(row.latitude), Number(row.longitude));
      setOnLabel = `Set on ${new Date(row.updatedAt).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`;
    }
  }

  return {
    shopName: profile.shopName,
    approvalLabel: profile.approvalLabel.replace(" shop", ""),
    saved,
    placeLabel,
    setOnLabel,
    buttonLabel: "I'm at my shop — update location",
    note: "Only update this while at your shop. Buyers use it for distance and Google Maps directions.",
  };
}

export async function getSellerTerms(): Promise<SellerTerms> {
  const profile = await getSellerProfile();
  return {
    shopName: profile.shopName,
    approvalLabel: profile.approvalLabel.replace(" shop", ""),
    lastUpdatedLabel: `Last updated: ${new Date().toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`,
    sections: [
      {
        title: "Using the app",
        body: "Shops post food; buyers collect and pay at the shop. We don't sell food or take payments.",
      },
      {
        title: "Food safety",
        body: "Shops are responsible for the food they post, including allergen notes and the safety of free food.",
      },
      {
        title: "Your data",
        body: "We store your email and use your location only to sort food by distance.",
      },
      {
        title: "Reports",
        body: "False or abusive reports may lead to your account being limited.",
      },
    ],
    note: "By registering a shop you agree to these terms and the privacy policy.",
  };
}
