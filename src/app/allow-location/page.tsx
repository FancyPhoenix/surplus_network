import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getHeaderInfo } from "@/lib/buyer/profile";
import { LocationAccessCard } from "@/components/buyer/location/location-access-card";
import { allowLocationContent } from "@/lib/buyer/location-access";

export const metadata: Metadata = {
  title: "Allow location | Surplus Network",
  description: "Allow location so nearby surplus food appears first.",
};

export const dynamic = "force-dynamic";

/** Figma "Buyer · Allow location": onboarding step after a buyer signs in, skipped once a location is saved. */
export default async function AllowLocationPage() {
  if ((await getHeaderInfo()).hasLocation) redirect("/");
  return <LocationAccessCard variant="allow" content={allowLocationContent} />;
}
