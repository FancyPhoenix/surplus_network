import { getBuyerProfile } from "@/lib/buyer/profile";
import { jsonError } from "@/lib/api/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * HTTP boundary for the buyer profile. Server components read the repository
 * directly; client components can fetch this endpoint once auth exists.
 * Both paths use the same `getBuyerProfile` implementation.
 */
export async function GET() {
  const buyer = await getBuyerProfile();
  if (!buyer.id) return jsonError("Not authenticated.", 401);

  return Response.json(buyer, { headers: { "Cache-Control": "no-store" } });
}
