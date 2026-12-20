import type { Metadata } from "next";
import { SellerProfileScreen } from "@/components/seller/seller-profile";
import { getSellerProfile } from "@/lib/seller/profile";

export const metadata: Metadata = {
  title: "Seller profile | Surplus",
  description: "Manage your shop account, location, and public profile.",
};

export const dynamic = "force-dynamic";

/** Figma "Seller · Profile" at /seller/profile. */
export default async function SellerProfilePage() {
  // TODO: read the signed-in seller/shop from auth instead of the example profile.
  const profile = await getSellerProfile();

  return <SellerProfileScreen profile={profile} />;
}
