import { jsonError } from "@/lib/api/validation";
import { getCurrentUserId } from "@/lib/seller/context";
import { reverseGeocodeLabel } from "@/lib/buyer/location-label";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Area name for coordinates, e.g. { "label": "Sanchaung, Yangon" }, or
 * { "label": null } when none is found. Signed-in users only; rounding and
 * caching happen in reverseGeocodeLabel.
 */

export async function GET(req: Request) {
  if (!(await getCurrentUserId())) return jsonError("Not authenticated.", 401);

  const params = new URL(req.url).searchParams;
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  if (!params.get("lat") || !params.get("lng") || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return jsonError("Give lat and lng as numbers.");
  }

  const label = await reverseGeocodeLabel(lat, lng);

  return Response.json({ label }, { headers: { "Cache-Control": "private, no-store" } });
}
