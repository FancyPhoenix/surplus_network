import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";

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
  const updated = await db
    .update(shops)
    .set({ isApproved: true, approvedAt: new Date(), rejectedAt: null, rejectionReason: null })
    .where(eq(shops.id, id))
    .returning({ id: shops.id, isApproved: shops.isApproved });

  if (updated.length === 0) return jsonError("Shop not found", 404);

  return Response.json({ ok: true, shop: updated[0] }, { headers: { "Cache-Control": "no-store" } });
}
