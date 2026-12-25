"use server";

import { findReportableFoodById } from "@/lib/buyer/food";
import { getDb } from "@/db";
import { reports } from "@/db/schema";
import { getCurrentBuyerId } from "@/lib/buyer/context";
import {
  isReportReason,
  REPORT_DETAILS_MAX,
  type ReportState,
} from "@/lib/buyer/report";

/**
 * Validates and saves a report to the database.
 */
export async function submitReport(
  foodId: string,
  _previous: ReportState,
  formData: FormData,
): Promise<ReportState> {
  const listing = await findReportableFoodById(foodId);
  if (!listing) {
    return { status: "error", message: "This post no longer exists." };
  }

  const reason = formData.get("reason");
  if (!isReportReason(reason)) {
    return {
      status: "error",
      field: "reason",
      message: "Choose what went wrong.",
    };
  }

  const details = String(formData.get("details") ?? "").trim();
  if (reason === "other" && !details) {
    return {
      status: "error",
      field: "details",
      message: "Tell us what happened.",
    };
  }
  if (details.length > REPORT_DETAILS_MAX) {
    return {
      status: "error",
      field: "details",
      message: `Keep it under ${REPORT_DETAILS_MAX} characters.`,
    };
  }

  const buyerId = await getCurrentBuyerId();
  if (!buyerId) {
    return { status: "error", message: "Buyer profile not found." };
  }

  const db = getDb();
  await db.insert(reports).values({
    listingId: listing.id,
    reporterId: buyerId,
    reason: reason as string,
    details: details || null,
  });

  return { status: "sent" };
}
