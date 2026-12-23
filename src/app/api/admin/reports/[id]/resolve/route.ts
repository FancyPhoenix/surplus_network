import { getDb } from "@/db";
import { reports, listings } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";
import {
  isForeignKeyViolation,
  isUuid,
  jsonError,
  readJsonObject,
} from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";
import { listingPhotoKeys } from "@/lib/photos";
import { deletePhotos } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

const ACTIONS = ["hide", "remove", "restore"] as const;
type ResolveAction = (typeof ACTIONS)[number];

function isResolveAction(value: unknown): value is ResolveAction {
  return typeof value === "string" && (ACTIONS as readonly string[]).includes(value);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth instanceof Response) return auth;

  const { id } = await params;
  if (!isUuid(id)) return jsonError("Invalid report id.");

  const body = await readJsonObject(req);
  const action = body?.action ?? "restore";
  if (!isResolveAction(action)) {
    return jsonError("Action must be 'hide', 'remove' or 'restore'.");
  }

  const db = getDb();
  const report = await db
    .select({ listingId: reports.listingId })
    .from(reports)
    .where(eq(reports.id, id))
    .limit(1);

  if (report.length === 0) return jsonError("Report not found", 404);

  const listingId = report[0].listingId;

  if (action === "remove") {
    // Deleting the listing cascades to its reports, including this one, so
    // there is no report row left to mark resolved afterwards.
    const photoKeys = await listingPhotoKeys([listingId]);
    try {
      await db.delete(listings).where(eq(listings.id, listingId));
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        return jsonError(
          "This listing has orders and cannot be deleted. Hide it instead.",
          409,
        );
      }
      throw error;
    }
    await deletePhotos(photoKeys);
    return Response.json({ ok: true, action }, { headers: NO_STORE });
  }

  if (action === "hide") {
    await db
      .update(listings)
      .set({ status: "archived" })
      .where(eq(listings.id, listingId));
  } else {
    // Restore only undoes a hide: a sold-out, reserved or expired listing
    // keeps its status, and a hidden one with no stock left stays hidden.
    await db
      .update(listings)
      .set({ status: "available" })
      .where(
        and(
          eq(listings.id, listingId),
          eq(listings.status, "archived"),
          gt(listings.quantityLeft, 0),
        ),
      );
  }

  const updated = await db
    .update(reports)
    .set({ resolvedAt: new Date(), resolvedAction: action })
    .where(eq(reports.id, id))
    .returning({ id: reports.id });

  if (updated.length === 0) return jsonError("Report not found", 404);

  return Response.json({ ok: true, action }, { headers: NO_STORE });
}
