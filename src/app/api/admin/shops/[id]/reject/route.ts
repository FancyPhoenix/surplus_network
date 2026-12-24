import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";
import { logAdminAction } from "@/lib/admin/audit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid shop id.");

  const body = await readJsonObject(req);
  const reason = typeof body?.reason === "string" ? body.reason : null;
  const message = typeof body?.message === "string" ? body.message : null;

  const rejectionReason = reason ? (message ? `${reason}: ${message}` : reason) : message;

  const db = getDb();
  const updated = await db.transaction(async (tx) => {
    const rows = await tx
      .update(shops)
      .set({ isApproved: false, rejectedAt: new Date(), rejectionReason })
      .where(eq(shops.id, id))
      .returning({ id: shops.id, name: shops.name });
    if (rows.length > 0) {
      await logAdminAction(tx, {
        actor: auth,
        action: "shop.rejected",
        targetType: "shop",
        targetId: id,
        targetLabel: rows[0].name,
        details: rejectionReason,
      });
    }
    return rows;
  });

  if (updated.length === 0) return jsonError("Shop not found", 404);

  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}