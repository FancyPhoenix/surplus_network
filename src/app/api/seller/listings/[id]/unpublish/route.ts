import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { isCurrentShopListing } from "@/lib/seller/context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!(await isCurrentShopListing(id))) return jsonError("Listing not found", 404);

  const db = getDb();

  const current = await db
    .select({ status: listings.status })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (current.length === 0) return jsonError("Listing not found", 404);

  if (current[0].status === "archived") {
    return jsonError("Listing is already unpublished.", 400);
  }

  const updated = await db
    .update(listings)
    .set({ status: "archived" })
    .where(eq(listings.id, id))
    .returning({ id: listings.id, status: listings.status });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true, status: updated[0].status });
}
