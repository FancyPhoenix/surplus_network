import { isUuid, jsonError } from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";
import { revokeAdmin } from "@/lib/admin/admins";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Remove someone's admin access (not your own). */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid id.");

  const result = await revokeAdmin(auth, id);
  if (!result.ok) return jsonError(result.message, result.status);
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
