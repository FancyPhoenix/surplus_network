import { jsonError, readJsonObject, resultResponse } from "@/lib/api/validation";
import { inviteMember } from "@/lib/seller/team";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST { email, role: "manager" | "staff" }: owner invites someone to the shop. */
export async function POST(req: Request) {
  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");
  return resultResponse(await inviteMember(body.email, body.role), 201);
}
