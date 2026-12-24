import { resultResponse } from "@/lib/api/validation";
import { getMyShopTeam } from "@/lib/seller/team";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** GET: the current user's shop team (members, plus pending invites for the owner). */
export async function GET() {
  return resultResponse(await getMyShopTeam());
}
