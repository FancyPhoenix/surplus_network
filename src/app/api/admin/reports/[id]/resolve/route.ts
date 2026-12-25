import { getDb } from "@/db";
import { reports, listings, shops } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";
import {
  isForeignKeyViolation,
  isUuid,
  jsonError,
  readJsonObject,
} from "@/lib/api/validation";
import { requireAdmin } from "@/lib/auth/admin";
import { logAdminAction, type AuditAction } from "@/lib/admin/audit";
import { listingPhotoKeys } from "@/lib/photos";
import { deletePhotos } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

/** "dismiss" closes a mistaken report and never changes the listing. */
const ACTIONS = ["hide", "remove", "restore", "dismiss"] as const;
type ResolveAction = (typeof ACTIONS)[number];

const AUDIT_ACTION: Record<ResolveAction, AuditAction> = {
  hide: "listing.hidden",
  remove: "listing.removed",
  restore: "listing.restored",
  dismiss: "report.dismissed",
};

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
    return jsonError("Action must be 'hide', 'remove', 'restore' or 'dismiss'.");
  }

  const db = getDb();
  const [report] = await db
    .select({
      listingId: reports.listingId,
      reason: reports.reason,
      listingName: listings.name,
      listingStatus: listings.status,
      shopName: shops.name,
    })
    .from(reports)
    .innerJoin(listings, eq(listings.id, reports.listingId))
    .innerJoin(shops, eq(shops.id, listings.shopId))
    .where(eq(reports.id, id))
    .limit(1);

  if (!report) return jsonError("Report not found", 404);

  // The admin's page may be out of date: newer reports can have hidden the
  // listing since, and then they need to restore, hide or remove it.
  if (action === "dismiss" && report.listingStatus === "archived") {
    return jsonError("This listing is now hidden. Reload the page to review it.", 409);
  }

  const { listingId } = report;
  const log = (tx: Parameters<typeof logAdminAction>[0], details: string) =>
    logAdminAction(tx, {
      actor: auth,
      action: AUDIT_ACTION[action],
      targetType: "listing",
      targetId: listingId,
      targetLabel: `${report.listingName} (${report.shopName})`,
      details,
    });
  const reported = `Reported for: ${report.reason}`;

  if (action === "remove") {
    // Deleting the listing cascades to its reports, including this one, so
    // there is no report row left to mark resolved afterwards.
    const photoKeys = await listingPhotoKeys([listingId]);
    try {
      await db.transaction(async (tx) => {
        await tx.delete(listings).where(eq(listings.id, listingId));
        await log(tx, reported);
      });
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

  const updated = await db.transaction(async (tx) => {
    let note = reported;
    if (action === "hide") {
      await tx
        .update(listings)
        .set({ status: "archived" })
        .where(eq(listings.id, listingId));
    } else if (action === "restore") {
      // Restore only undoes a hide: a sold-out, reserved or expired listing
      // keeps its status, and a hidden one with no stock left stays hidden.
      const restored = await tx
        .update(listings)
        .set({ status: "available" })
        .where(
          and(
            eq(listings.id, listingId),
            eq(listings.status, "archived"),
            gt(listings.quantityLeft, 0),
          ),
        )
        .returning({ id: listings.id });
      note = restored.length > 0
        ? `${reported}. Back on sale.`
        : `${reported}. Report closed; the listing wasn't hidden, so it stays as it was.`;
    }

    const rows = await tx
      .update(reports)
      .set({ resolvedAt: new Date(), resolvedAction: action })
      .where(eq(reports.id, id))
      .returning({ id: reports.id });
    if (rows.length > 0) await log(tx, note);
    return rows;
  });

  if (updated.length === 0) return jsonError("Report not found", 404);

  return Response.json({ ok: true, action }, { headers: NO_STORE });
}
