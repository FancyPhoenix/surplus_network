import type { Metadata } from "next";
import { RegisterShop } from "@/components/seller/register-shop";
import { requireNoShop } from "@/lib/seller/onboarding";
import { getMyInvites } from "@/lib/seller/team";

export const metadata: Metadata = { title: "Register your shop | Surplus Network" };

// Reads the signed-in user's pending invites on every request.
export const dynamic = "force-dynamic";

/** Figma "Seller · Register shop". */
export default async function RegisterShopPage() {
  // Onboarding step 1; anyone who already has a shop goes to their dashboard.
  await requireNoShop();
  const invites = await getMyInvites();
  return <RegisterShop inviteCount={invites.ok ? invites.value.length : 0} />;
}
