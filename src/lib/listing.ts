/** True while buyers can still get this food. The one rule for "live" on both sides of the app. */
export function isOnOffer(
  listing: { status: string; quantityLeft: number; pickupUntil: Date },
  now = new Date(),
): boolean {
  return listing.status === "available" && listing.quantityLeft > 0 && listing.pickupUntil > now;
}
