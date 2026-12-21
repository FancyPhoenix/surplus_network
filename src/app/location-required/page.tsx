import type { Metadata } from "next";
import { LocationAccessCard } from "@/components/buyer/location/location-access-card";
import { locationRequiredContent } from "@/lib/buyer/location-access";

export const metadata: Metadata = {
  title: "Location required | Surplus Network",
  description: "Location is needed to show nearby surplus food.",
};

/** Figma "Buyer · Location required (denied)" at /location-required. */
export default function LocationRequiredPage() {
  return <LocationAccessCard variant="required" content={locationRequiredContent} />;
}
