import type { Metadata } from "next";
import { SellerTermsPrivacyScreen } from "@/components/seller/seller-terms-privacy";
import { getSellerTerms } from "@/lib/seller/profile-pages";
import { getSellerProfile } from "@/lib/seller/profile";

export const metadata: Metadata = {
  title: "Terms & privacy | Surplus",
  description: "Seller terms and privacy information.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Terms & privacy" at /seller/profile/terms-privacy. */
export default async function SellerTermsPrivacyPage() {
  const terms = await getSellerTerms();
  const profile = await getSellerProfile();

  return <SellerTermsPrivacyScreen terms={terms} shopPreviewHref={profile.shopPreviewHref} />;
}