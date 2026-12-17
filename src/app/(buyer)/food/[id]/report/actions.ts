"use server";

import { findFoodById } from "@/lib/buyer/food";
import {
  isReportReason,
  REPORT_DETAILS_MAX,
  type ReportState,
} from "@/lib/buyer/report";

/**
 * Checks a report and accepts it.
 * There is no sign-in or reports table yet: once they exist, check the buyer's
 * session here and save the report instead of only validating it.
 */
export async function submitReport(
  foodId: string,
  _previous: ReportState,
  formData: FormData,
): Promise<ReportState> {
  if (!findFoodById(foodId)) {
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

  return { status: "sent" };
}
