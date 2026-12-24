import { jsonError, readJsonObject, resultResponse } from "@/lib/api/validation";
import { changeMemberRole, removeMember } from "@/lib/seller/team";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Ctx = { params: Promise<{ userId: string }> };

/** PATCH { role: "manager" | "staff" }: owner changes a member's role. */
export async function PATCH(req: Request, { params }: Ctx) {
  const { userId } = await params;
  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");
  return resultResponse(await changeMemberRole(userId, body.role));
}

/** DELETE: owner removes a member, or a member removes themselves (leaves). */
export async function DELETE(_req: Request, { params }: Ctx) {
  const { userId } = await params;
  return resultResponse(await removeMember(userId));
}
