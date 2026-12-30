"use server";

import { findSoldOutFoodById } from "@/lib/buyer/food";
import { hasVerifiedPickupForListing } from "@/lib/pickup";
import { saveReport } from "@/lib/reports";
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
  // Any post buyers can still open, including sold-out and expired ones.
  const listing = await findSoldOutFoodById(foodId);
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
    return { status: "error", message: "Sign in to send a report." };
  }
  if (!(await hasVerifiedPickupForListing(foodId, buyerId))) {
    return {
      status: "error",
      message: "Verify your in-person pickup before sending a report.",
    };
  }

  await saveReport({
    listingId: listing.id,
    listingLabel: `${listing.name} (${listing.shop.name})`,
    reporterId: buyerId,
    reason,
    details: details || null,
  });

  return { status: "sent" };
}
