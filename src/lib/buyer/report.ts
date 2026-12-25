/*
 * Reasons a buyer can give when reporting a food post.
 * Shared by the report form (client) and the submit action (server).
 */

export const reportReasons = [
  {
    value: "not-available",
    label: "Food wasn’t at the shop",
    hint: "The shop said it was gone or never had it",
  },
  {
    value: "wrong-details",
    label: "Price or details are wrong",
    hint: "Different price, amount or pick-up time",
  },
  {
    value: "unsafe",
    label: "Food seemed unsafe or spoiled",
    hint: "Bad smell, past its date or made someone ill",
  },
  {
    value: "asked-payment",
    label: "Asked to pay online or extra",
    hint: "Payment should only happen at the counter",
  },
  {
    value: "other",
    label: "Something else",
    hint: "Tell us below",
  },
] as const;

export type ReportReason = (typeof reportReasons)[number]["value"];

export const REPORT_DETAILS_MAX = 500;

/** Reports from this many different buyers hide a post until an admin checks it. */
export const REPORTS_TO_HIDE = 3;

export function isReportReason(value: unknown): value is ReportReason {
  return reportReasons.some((reason) => reason.value === value);
}

export type ReportState =
  | { status: "idle" }
  | { status: "error"; message: string; field?: "reason" | "details" }
  | { status: "sent" };
