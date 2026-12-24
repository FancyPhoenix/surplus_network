import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";
import { logAdminAction } from "@/lib/admin/audit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid shop id.");

  const db = getDb();
  const updated = await db.transaction(async (tx) => {
    const rows = await tx
      .update(shops)
      .set({ isApproved: true, approvedAt: new Date(), rejectedAt: null, rejectionReason: null })
      .where(eq(shops.id, id))
      .returning({ id: shops.id, isApproved: shops.isApproved, name: shops.name });
    if (rows.length > 0) {
      await logAdminAction(tx, {
        actor: auth,
        action: "shop.approved",
        targetType: "shop",
        targetId: id,
        targetLabel: rows[0].name,
      });
    }
    return rows;
  });

  if (updated.length === 0) return jsonError("Shop not found", 404);

  return Response.json({ ok: true, shop: { id: updated[0].id, isApproved: updated[0].isApproved } }, { headers: { "Cache-Control": "no-store" } });
}
