"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitReport } from "@/app/(buyer)/food/[id]/report/actions";
import {
  REPORT_DETAILS_MAX,
  reportReasons,
  type ReportReason,
  type ReportState,
} from "@/lib/buyer/report";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

const initialState: ReportState = { status: "idle" };

/** Reason list, optional details and the send button. Shows a thank-you message once sent. */
export function ReportForm({ foodId }: { foodId: string }) {
  const [state, formAction, pending] = useActionState(
    submitReport.bind(null, foodId),
    initialState,
  );
  // Controlled, so the answers stay put when the server sends back an error.
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");

  if (state.status === "sent") return <ReportSent foodId={foodId} />;

  const error = state.status === "error" ? state : null;
  const detailsRequired = reason === "other";

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <fieldset
        aria-describedby={error?.field === "reason" ? "reason-error" : undefined}
        className="flex flex-col gap-2.5"
      >
        <legend className="pb-2.5 text-body-sm font-bold text-ink-900">
          What went wrong? <span className="text-danger-600">*</span>
        </legend>

        {reportReasons.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3 rounded-btn border-[1.5px] border-ink-200 bg-white px-3.5 py-3 hover:border-ink-400 has-checked:border-danger-500 has-checked:bg-danger-100 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-700"
          >
            <input
              type="radio"
              name="reason"
              value={option.value}
              checked={reason === option.value}
              onChange={() => setReason(option.value)}
              className="size-4.5 shrink-0 accent-danger-500 focus-visible:outline-none"
            />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-body-lg font-bold text-ink-900">
                {option.label}
              </span>
              <span className="text-caption font-medium text-ink-600">
                {option.hint}
              </span>
            </span>
          </label>
        ))}

        {error?.field === "reason" && (
          <p id="reason-error" className="text-caption font-semibold text-danger-600">
            {error.message}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="report-details" className="text-body-sm font-bold text-ink-900">
          Details{" "}
          {detailsRequired ? (
            <span className="text-danger-600">*</span>
          ) : (
            <span className="font-medium text-ink-600">(optional)</span>
          )}
        </label>
        <textarea
          id="report-details"
          name="details"
          rows={4}
          maxLength={REPORT_DETAILS_MAX}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          aria-invalid={error?.field === "details" || undefined}
          aria-describedby={`details-hint${error?.field === "details" ? " details-error" : ""}`}
          placeholder="What happened when you went to pick it up?"
          className="resize-y rounded-btn border-[1.5px] border-ink-200 bg-white p-3.5 text-body font-medium text-ink-900 outline-none placeholder:text-ink-400 focus:border-brand-600 focus:ring-1 focus:ring-brand-600 aria-invalid:border-danger-500"
        />
        <div className="flex justify-between gap-3">
          <p id="details-hint" className="text-micro font-medium text-ink-600">
            Don’t include phone numbers or other personal details.
          </p>
          <p aria-hidden="true" className="shrink-0 text-micro font-medium text-ink-600">
            {details.length}/{REPORT_DETAILS_MAX}
          </p>
        </div>
        {error?.field === "details" && (
          <p id="details-error" className="text-caption font-semibold text-danger-600">
            {error.message}
          </p>
        )}
      </div>

      {error && !error.field && (
        <p className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-body-sm font-semibold text-danger-600">
          {error.message}
        </p>
      )}

      <p aria-live="polite" className="sr-only">
        {error?.message ?? ""}
      </p>

      <button
        type="submit"
        disabled={pending}
        className={`flex h-12.5 items-center justify-center rounded-btn bg-danger-500 px-4 text-button text-white hover:bg-danger-600 disabled:opacity-40 ${focusClasses}`}
      >
        {pending ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}

function ReportSent({ foodId }: { foodId: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the message so screen readers announce it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-center gap-3 py-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-brand-100 text-brand-600">
        <CircleCheck aria-hidden="true" className="size-7" />
      </span>
      <h2 ref={headingRef} tabIndex={-1} className="text-title text-ink-900 outline-none">
        Thanks for letting us know
      </h2>
      <p className="max-w-90 text-body-sm font-medium text-ink-600">
        Our team will check this post. If something is wrong, we’ll fix it or
        take the post down.
      </p>
      <div className="flex w-full flex-col gap-2.5 pt-3">
        <Link
          href="/"
          className={`flex h-12.5 items-center justify-center rounded-btn bg-brand-600 px-4 text-button text-white hover:bg-brand-700 ${focusClasses}`}
        >
          Back to nearby food
        </Link>
        <Link
          href={`/food/${foodId}`}
          className={`flex h-12.5 items-center justify-center rounded-btn border-[1.5px] border-ink-200 bg-white px-4 text-body-lg font-bold text-ink-900 hover:bg-ink-100 ${focusClasses}`}
        >
          Back to the post
        </Link>
      </div>
    </div>
  );
}
