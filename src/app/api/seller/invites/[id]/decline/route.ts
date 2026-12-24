import { resultResponse } from "@/lib/api/validation";
import { declineInvite } from "@/lib/seller/team";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST: turn down the invite. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return resultResponse(await declineInvite(id));
}
