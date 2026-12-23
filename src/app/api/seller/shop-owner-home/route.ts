import { jsonError } from "@/lib/api/validation";
import { getCurrentShopId } from "@/lib/seller/context";
import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * HTTP boundary for the shop-owner home data. Server components read the
 * repository directly; client components can fetch this endpoint. Both paths
 * use the same `getShopOwnerHome` implementation.
 */
export async function GET() {
  // Signed out, or not in a shop: say so instead of returning an empty home.
  if (!(await getCurrentShopId())) {
    return jsonError("Not authenticated or not a member of a shop.", 401);
  }

  const home = await getShopOwnerHome();

  return Response.json(home, { headers: { "Cache-Control": "no-store" } });
}
