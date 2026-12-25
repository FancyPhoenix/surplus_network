/** Saving buyer reports, and hiding a post once enough buyers report it. Server-only. */

import { and, countDistinct, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { listings, reports } from "@/db/schema";
import { logAdminAction } from "@/lib/admin/audit";
import { REPORTS_TO_HIDE, type ReportReason } from "@/lib/buyer/report";

type Reader = Pick<ReturnType<typeof getDb>, "select">;

/** How many different buyers have reports on this post that no admin has checked yet. */
async function openReporters(db: Reader, listingId: string): Promise<number> {
  const [row] = await db
    .select({ buyers: countDistinct(reports.reporterId) })
    .from(reports)
    .where(and(eq(reports.listingId, listingId), isNull(reports.resolvedAt)));
  return Number(row?.buyers ?? 0);
}

/**
 * Saves a report. When it is the one that brings the post to REPORTS_TO_HIDE
 * different buyers, the post is hidden until an admin restores or removes it.
 * A buyer's repeat report on a post still waiting for a check is not added.
 */
export async function saveReport(input: {
  listingId: string;
  listingLabel: string;
  reporterId: string;
  reason: ReportReason;
  details: string | null;
}): Promise<void> {
  const { listingId, reporterId, reason, details } = input;

  await getDb().transaction(async (tx) => {
    // Lock the post, so reports sent at the same moment are counted one by one.
    await tx.select({ id: listings.id }).from(listings).where(eq(listings.id, listingId)).for("update");

    const [already] = await tx
      .select({ id: reports.id })
      .from(reports)
      .where(
        and(
          eq(reports.listingId, listingId),
          eq(reports.reporterId, reporterId),
          isNull(reports.resolvedAt),
        ),
      )
      .limit(1);
    if (already) return;

    await tx.insert(reports).values({ listingId, reporterId, reason, details });

    const buyers = await openReporters(tx, listingId);
    if (buyers < REPORTS_TO_HIDE) return;

    const hidden = await tx
      .update(listings)
      .set({ status: "archived" })
      .where(and(eq(listings.id, listingId), eq(listings.status, "available")))
      .returning({ id: listings.id });
    if (hidden.length === 0) return;

    await logAdminAction(tx, {
      actor: { userId: null, name: "Automatic" },
      action: "listing.hidden",
      targetType: "listing",
      targetId: listingId,
      targetLabel: input.listingLabel,
      details: `Reported by ${buyers} buyers. Hidden until checked.`,
    });
  });
}

/** True when a post is hidden because of reports, so the shop can't put it back itself. */
export async function isHiddenByReports(listingId: string): Promise<boolean> {
  const db = getDb();
  const [hiddenByAdmin] = await db
    .select({ id: reports.id })
    .from(reports)
    .where(and(eq(reports.listingId, listingId), eq(reports.resolvedAction, "hide")))
    .limit(1);
  return Boolean(hiddenByAdmin) || (await openReporters(db, listingId)) >= REPORTS_TO_HIDE;
}
