import { getShopOwnerHome } from "@/lib/seller/shop-owner-home";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * HTTP boundary for the shop-owner home data. Server components read the
 * repository directly; client components can fetch this endpoint once auth
 * exists. Both paths use the same `getShopOwnerHome` implementation.
 */
export async function GET() {
  const home = await getShopOwnerHome();

  return Response.json(home, { headers: { "Cache-Control": "no-store" } });
}
