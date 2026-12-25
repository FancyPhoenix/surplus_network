import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { jsonError, readJsonObject } from "@/lib/api/validation";
import { getCurrentBuyerId } from "@/lib/buyer/context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

function validateCoordinates(lat: unknown, lng: unknown): { lat: number; lng: number } | null {
  const latitude = typeof lat === "number" ? lat : typeof lat === "string" ? Number(lat) : NaN;
  const longitude = typeof lng === "number" ? lng : typeof lng === "string" ? Number(lng) : NaN;

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) return null;
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) return null;

  return { lat: latitude, lng: longitude };
}

export async function GET() {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return jsonError("Not authenticated.", 401);

  const db = getDb();
  const profile = await db
    .select({
      latitude: profiles.latitude,
      longitude: profiles.longitude,
      locationLabel: profiles.locationLabel,
    })
    .from(profiles)
    .where(eq(profiles.id, buyerId))
    .limit(1);

  if (profile.length === 0) return jsonError("Buyer profile not found.", 404);

  return Response.json(
    {
      latitude: profile[0].latitude,
      longitude: profile[0].longitude,
      locationLabel: profile[0].locationLabel,
    },
    { headers: NO_STORE },
  );
}

export async function POST(req: Request) {
  const buyerId = await getCurrentBuyerId();
  if (!buyerId) return jsonError("Not authenticated.", 401);

  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const coords = validateCoordinates(body.latitude, body.longitude);
  if (!coords) return jsonError("Invalid latitude or longitude.");

  // Save coordinates immediately. The area label is best-effort display data;
  // the next page view looks it up after responding, so a slow geocoder stalls nothing.
  const db = getDb();
  const updated = await db
    .update(profiles)
    .set({
      latitude: String(coords.lat),
      longitude: String(coords.lng),
      locationLabel: null,
    })
    .where(eq(profiles.id, buyerId))
    .returning({
      id: profiles.id,
      latitude: profiles.latitude,
      longitude: profiles.longitude,
      locationLabel: profiles.locationLabel,
    });

  if (updated.length === 0) return jsonError("Buyer profile not found.", 404);

  return Response.json(updated[0], { headers: NO_STORE });
}
