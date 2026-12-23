import { resultResponse } from "@/lib/api/validation";
import { getMyInvites } from "@/lib/seller/team";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** GET: unexpired invites addressed to the signed-in user's verified email. */
export async function GET() {
  return resultResponse(await getMyInvites());
}
