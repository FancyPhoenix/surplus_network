import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getHeaderInfo } from "@/lib/buyer/profile";
import { LocationAccessCard } from "@/components/buyer/location/location-access-card";
import { locationRequiredContent } from "@/lib/buyer/location-access";

export const metadata: Metadata = {
  title: "Location required | Surplus Network",
  description: "Location is needed to show nearby surplus food.",
};

export const dynamic = "force-dynamic";

/** Figma "Buyer · Location required (denied)": shown when location is blocked during onboarding. */
export default async function LocationRequiredPage() {
  if ((await getHeaderInfo()).hasLocation) redirect("/");
  return <LocationAccessCard variant="required" content={locationRequiredContent} />;
}
