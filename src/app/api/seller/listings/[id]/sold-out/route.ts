import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { requireShopStaff } from "@/lib/seller/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");

  const db = getDb();
  const current = await db
    .select({ id: listings.id, shopId: listings.shopId })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (current.length === 0) return jsonError("Listing not found", 404);

  // Enforce shop ownership.
  const auth = await requireShopStaff(current[0].shopId);
  if (auth instanceof Response) return auth;

  const updated = await db
    .update(listings)
    .set({ status: "sold_out", soldOutAt: new Date(), quantityLeft: 0 })
    // Not for hidden posts: restocking a sold-out post would put it back on sale.
    .where(and(eq(listings.id, id), ne(listings.status, "archived")))
    .returning({ id: listings.id });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true });
}
