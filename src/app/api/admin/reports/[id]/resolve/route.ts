import { getDb } from "@/db";
import { reports, listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError, readJsonObject } from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid report id.");

  const body = await readJsonObject(req);
  const action = typeof body?.action === "string" ? body.action : "restore";

  const db = getDb();
  const report = await db
    .select({ listingId: reports.listingId })
    .from(reports)
    .where(eq(reports.id, id))
    .limit(1);

  if (report.length === 0) return jsonError("Report not found", 404);

  const listingId = report[0].listingId;

  if (action === "hide") {
    await db.update(listings).set({ status: "archived" }).where(eq(listings.id, listingId));
  } else if (action === "remove") {
    await db.delete(listings).where(eq(listings.id, listingId));
  } else if (action === "restore") {
    await db.update(listings).set({ status: "available" }).where(eq(listings.id, listingId));
  }

  const updated = await db
    .update(reports)
    .set({ resolvedAt: new Date(), resolvedAction: action })
    .where(eq(reports.id, id))
    .returning({ id: reports.id });

  if (updated.length === 0) return jsonError("Report not found", 404);

  return Response.json({ ok: true }, { headers: NO_STORE });
}