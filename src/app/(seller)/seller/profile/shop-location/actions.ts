"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { getCurrentShopId, getCurrentShopIdForRole } from "@/lib/seller/context";
import { isUuid } from "@/lib/api/validation";
import { reverseGeocodeLabel } from "@/lib/buyer/location-label";

export type ShopLocationState = {
  ok: boolean;
  message?: string;
  saved?: boolean;
  /** Area name for the saved spot, e.g. "Sanchaung, Yangon", when one is found. */
  placeLabel?: string | null;
};

/** Persists the shop's coordinates from the seller's current location. */
export async function submitShopLocation(
  latitude: number,
  longitude: number,
): Promise<ShopLocationState> {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    return { ok: false, message: "Invalid latitude." };
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return { ok: false, message: "Invalid longitude." };
  }

  if (!(await getCurrentShopId())) {
    return { ok: false, message: "No shop found. Register a shop first." };
  }
  // The location is part of the shop details: manager role or higher.
  const shopId = await getCurrentShopIdForRole("manager");
  if (!shopId || !isUuid(shopId)) {
    return { ok: false, message: "You need to be the shop owner or a manager to do this." };
  }

  const db = getDb();
  const updated = await db
    .update(shops)
    .set({ latitude: String(latitude), longitude: String(longitude) })
    .where(eq(shops.id, shopId))
    .returning({ id: shops.id });

  if (updated.length === 0) {
    return { ok: false, message: "Shop not found." };
  }

  return { ok: true, saved: true, placeLabel: await reverseGeocodeLabel(latitude, longitude) };
}