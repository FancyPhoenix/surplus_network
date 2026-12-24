import { resultResponse } from "@/lib/api/validation";
import { revokeInvite } from "@/lib/seller/team";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** DELETE: owner cancels a pending invite. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return resultResponse(await revokeInvite(id));
}
