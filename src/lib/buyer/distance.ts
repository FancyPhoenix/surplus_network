import { sql, type SQL } from "drizzle-orm";
import { shops } from "@/db/schema";

type Coordinates = { latitude: number; longitude: number };

/** Metres from the buyer to a shop, or null when either location isn't known. */
export function distanceToShop(
  buyer: Coordinates | undefined,
  shop: { latitude: string | null; longitude: string | null },
): number | null {
  if (!buyer || shop.latitude === null || shop.longitude === null) return null;
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(Number(shop.latitude) - buyer.latitude);
  const dLon = toRad(Number(shop.longitude) - buyer.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(buyer.latitude)) * Math.cos(toRad(Number(shop.latitude))) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/**
 * ORDER BY for nearest shop first, unknown locations last, so the database
 * can return just one page. This is the haversine `a` term above: it grows
 * with distance, which is all that sorting needs.
 */
export function nearestFirst({ latitude, longitude }: Coordinates): SQL {
  const lat = sql`${shops.latitude}::float8`;
  const lon = sql`${shops.longitude}::float8`;
  return sql`(power(sin(radians(${lat} - ${latitude}::float8) / 2), 2)
    + cos(radians(${latitude}::float8)) * cos(radians(${lat}))
    * power(sin(radians(${lon} - ${longitude}::float8) / 2), 2)) asc nulls last`;
}
