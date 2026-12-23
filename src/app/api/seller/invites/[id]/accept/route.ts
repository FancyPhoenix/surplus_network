import { resultResponse } from "@/lib/api/validation";
import { acceptInvite } from "@/lib/seller/team";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST: join the shop named in the invite. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return resultResponse(await acceptInvite(id));
}
