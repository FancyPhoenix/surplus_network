import type { Metadata } from "next";
import { LocationAccessCard } from "@/components/buyer/location/location-access-card";
import { allowLocationContent } from "@/lib/buyer/location-access";

export const metadata: Metadata = {
  title: "Allow location | Surplus Network",
  description: "Allow location so nearby surplus food appears first.",
};

/** Figma "Buyer · Allow location" at /allow-location. */
export default function AllowLocationPage() {
  return <LocationAccessCard variant="allow" content={allowLocationContent} />;
}
