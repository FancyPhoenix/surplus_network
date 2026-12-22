import { getDb } from "@/db";
import { listings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isUuid, jsonError } from "@/lib/api/validation";
import { isCurrentShopListing } from "@/lib/seller/context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid listing id.");
  if (!(await isCurrentShopListing(id))) return jsonError("Listing not found", 404);

  const db = getDb();
  const updated = await db
    .update(listings)
    .set({ status: "sold_out", soldOutAt: new Date(), quantityLeft: 0 })
    .where(eq(listings.id, id))
    .returning({ id: listings.id });

  if (updated.length === 0) return jsonError("Listing not found", 404);

  return Response.json({ ok: true });
}
