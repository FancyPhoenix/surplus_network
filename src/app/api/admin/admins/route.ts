import { jsonError, readJsonObject } from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";
import { grantAdmin, listAdmins } from "@/lib/admin/admins";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

/** Everyone with admin access. */
export async function GET() {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const admins = await listAdmins();
  return Response.json(
    { admins: admins.map((a) => ({ ...a, isYou: a.id === auth.userId })) },
    { headers: NO_STORE },
  );
}

/** Make someone an admin: { "email": "..." }. */
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const body = await readJsonObject(req);
  if (typeof body?.email !== "string") return jsonError("Give the person's email.");

  const result = await grantAdmin(auth, body.email);
  if (!result.ok) return jsonError(result.message, result.status);
  return Response.json({ ok: true, admin: result.admin }, { status: 201, headers: NO_STORE });
}
