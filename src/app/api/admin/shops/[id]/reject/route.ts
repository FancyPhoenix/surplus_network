import { getDb } from "@/db";
import { shops } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";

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

  const db = getDb();
  const updated = await db
    .update(shops)
    .set({
      isApproved: false,
      rejectedAt: new Date(),
      rejectionReason: reason ? (message ? `${reason}: ${message}` : reason) : message,
    })
    .where(eq(shops.id, id))
    .returning({ id: shops.id });

  if (updated.length === 0) return jsonError("Shop not found", 404);

  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}