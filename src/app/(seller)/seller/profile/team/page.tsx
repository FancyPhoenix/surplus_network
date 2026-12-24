import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SellerTeamScreen } from "@/components/seller/seller-team";
import { getSellerProfile } from "@/lib/seller/profile";
import { getMyShopTeam } from "@/lib/seller/team";

export const metadata: Metadata = {
  title: "Team | Surplus",
  description: "Invite managers and staff to help run your shop.",
};

export const dynamic = "force-dynamic";

/** Seller · Team at /seller/profile/team. */
export default async function SellerTeamPage({
  searchParams,
}: PageProps<"/seller/profile/team">) {
  const team = await getMyShopTeam();
  // Not in a shop (or signed out): the seller start page handles both.
  if (!team.ok) redirect("/seller/register-shop");

  const profile = await getSellerProfile();
  const error = (await searchParams).error;

  return (
    <SellerTeamScreen
      team={team.value}
      approvalLabel={profile.approvalLabel}
      shopPreviewHref={profile.shopPreviewHref}
      error={typeof error === "string" ? error : undefined}
    />
  );
}
