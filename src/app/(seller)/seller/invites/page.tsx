import type { Metadata } from "next";
import { SellerInvitesScreen } from "@/components/seller/seller-invites";
import { getMyInvites } from "@/lib/seller/team";

export const metadata: Metadata = {
  title: "Shop invites | Surplus",
  description: "Accept an invitation to join a shop's team.",
};

export const dynamic = "force-dynamic";

/** Seller · Invites at /seller/invites. */
export default async function SellerInvitesPage({
  searchParams,
}: PageProps<"/seller/invites">) {
  const invites = await getMyInvites();
  const error = (await searchParams).error;

  return (
    <SellerInvitesScreen
      invites={invites.ok ? invites.value : []}
      error={typeof error === "string" ? error : undefined}
    />
  );
}
