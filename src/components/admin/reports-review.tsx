"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Flag,
  Image as ImageIcon,
  Store,
} from "lucide-react";

type RawReport = {
  id: string;
  listingId: string;
  reporterId: string;
  reason: string;
  details?: string | null;
  createdAt: string;
  listingName?: string | null;
  shopName?: string | null;
  shopId?: string | null;
  resolvedAt?: string | null;
  resolvedAction?: string | null;
};

type Report = {
  id: string;
  listing: string;
  shop: string;
  submitted: string;
  count: number;
  hidden: boolean;
  resolved: boolean;
  removed: boolean;
  summary: string;
  price: string;
  previousPrice?: string;
  reportIds: string[];
  reports: { reason: string; note: string; reportedAt: string }[];
};

type Filter = "hidden" | "open" | "resolved";

const EMPTY_REPORT: Report = {
  id: "",
  listing: "",
  shop: "",
  submitted: "",
  count: 0,
  hidden: false,
  resolved: false,
  removed: false,
  summary: "",
  price: "",
  reportIds: [],
  reports: [],
};

function groupReports(raw: RawReport[]): Report[] {
  const byListing = new Map<string, Report>();

  for (const r of raw) {
    const existing = byListing.get(r.listingId);
    const summaryPart = r.reason;
    const notePart = r.details ?? "";
    const timePart = new Date(r.createdAt).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    if (!existing) {
      byListing.set(r.listingId, {
        id: r.listingId,
        listing: r.listingName ?? "Unknown listing",
        shop: r.shopName ?? r.shopId ?? "Unknown shop",
        submitted: timePart,
        count: 1,
        hidden: r.resolvedAction === "hide" || r.resolvedAction === "remove",
        resolved: !!r.resolvedAt,
        removed: r.resolvedAction === "remove",
        summary: summaryPart,
        price: "",
        reportIds: [r.id],
        reports: [{ reason: summaryPart, note: notePart, reportedAt: timePart }],
      });
    } else {
      existing.count += 1;
      existing.reportIds.push(r.id);
      existing.reports.push({ reason: summaryPart, note: notePart, reportedAt: timePart });
      existing.summary = `${existing.reports.map((x) => x.reason).join(", ")}`;
      if (r.resolvedAt) {
        existing.resolved = true;
        existing.hidden = r.resolvedAction === "hide" || r.resolvedAction === "remove";
        existing.removed = r.resolvedAction === "remove";
      }
    }
  }

  return Array.from(byListing.values()).sort(
    (a, b) => new Date(b.submitted).getTime() - new Date(a.submitted).getTime(),
  );
}

export function ReportsReview() {
  const [filter, setFilter] = useState<Filter>("hidden");
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [mobileDetail, setMobileDetail] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const openCount = reports.filter((report) => !report.resolved).length;
  const hiddenCount = reports.filter(
    (report) => report.hidden && !report.resolved,
  ).length;

  const visibleReports =
    filter === "hidden"
      ? reports.filter((report) => report.hidden && !report.resolved)
      : filter === "open"
        ? reports.filter((report) => !report.resolved)
        : reports.filter((report) => report.resolved);
  const selected = reports.find((report) => report.id === selectedId) ?? EMPTY_REPORT;

  useEffect(() => {
    let cancelled = false;

    async function fetchReports() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/reports", {
          headers: { "Cache-Control": "no-store" },
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error ?? "Failed to load reports.");
        }
        const data = await res.json();
        const raw = Array.isArray(data.reports) ? data.reports : [];
        if (!cancelled) {
          setReports(groupReports(raw));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load reports.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchReports();
    return () => {
      cancelled = true;
    };
  }, []);

  function chooseFilter(nextFilter: Filter) {
    setFilter(nextFilter);
    setMobileDetail(false);
    const nextReports =
      nextFilter === "hidden"
        ? reports.filter((report) => report.hidden && !report.resolved)
        : nextFilter === "open"
          ? reports.filter((report) => !report.resolved)
          : reports.filter((report) => report.resolved);
    if (!nextReports.some((report) => report.id === selectedId)) {
      setSelectedId(nextReports[0]?.id ?? "");
    }
  }

  async function resolveListing(action: "restore" | "hide" | "remove") {
    if (!selected || selected.resolved || selected.id === "") return;

    try {
      for (const reportId of selected.reportIds) {
        const res = await fetch(`/api/admin/reports/${reportId}/resolve`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error ?? "Failed to resolve report.");
        }
      }

      // Refetch to reflect persisted state.
      const res = await fetch("/api/admin/reports", {
        headers: { "Cache-Control": "no-store" },
      });
      if (res.ok) {
        const data = await res.json();
        const raw = Array.isArray(data.reports) ? data.reports : [];
        setReports(groupReports(raw));
      }

      setFilter("resolved");
      setMobileDetail(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resolve report.");
    }
  }

  return (
    <div
      data-mobile-report-detail={mobileDetail ? "true" : undefined}
      className="grid gap-5 lg:grid-cols-[minmax(300px,340px)_minmax(0,1fr)] lg:gap-7"
    >
      <section
        aria-labelledby="reports-title"
        className={mobileDetail ? "hidden lg:block" : ""}
      >
        <div className="mb-4">
          <h1 id="reports-title" className="text-title">
            Reports
          </h1>
          <p className="mt-1 text-caption text-ink-600">
            {openCount} open · newest first
          </p>
        </div>

        {loading ? (
          <div className="rounded-card border border-ink-200 bg-white p-5 text-center">
            <p className="text-body-sm text-ink-600">Loading reports…</p>
          </div>
        ) : error ? (
          <div className="rounded-card border border-ink-200 bg-white p-5 text-center text-danger-600">
            <p className="text-body-sm">{error}</p>
          </div>
        ) : (
          <>
            <div
              role="tablist"
              aria-label="Filter reports"
              className="mb-3 flex flex-wrap gap-2"
            >
              <FilterTab
                active={filter === "hidden"}
                label={`Hidden (${hiddenCount})`}
                onClick={() => chooseFilter("hidden")}
              />
              <FilterTab
                active={filter === "open"}
                label={`All open (${openCount})`}
                onClick={() => chooseFilter("open")}
              />
              <FilterTab
                active={filter === "resolved"}
                label="Resolved"
                onClick={() => chooseFilter("resolved")}
              />
            </div>

            <ul className="space-y-3">
              {visibleReports.map((report) => (
                <li key={report.id}>
                  <button
                    type="button"
                    aria-pressed={selectedId === report.id}
                    onClick={() => {
                      setSelectedId(report.id);
                      setMobileDetail(true);
                      setError("");
                    }}
                    className={`w-full rounded-card border bg-white p-3 text-left shadow-card transition-colors hover:border-brand-500 aria-pressed:border-2 ${
                      report.hidden
                        ? "border-danger-500 aria-pressed:border-danger-500"
                        : "border-ink-200 aria-pressed:border-brand-600"
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                        <ImageIcon aria-hidden="true" size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-sm font-bold">
                          {report.listing}
                        </span>
                        <span className="mt-0.5 block truncate text-caption text-ink-600">
                          {report.shop} · {report.submitted}
                        </span>
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-micro font-bold ${
                            report.resolved
                              ? "bg-brand-100 text-brand-700"
                              : report.hidden
                                ? "bg-danger-100 text-danger-600"
                                : "bg-warn-100 text-warn-700"
                          }`}
                        >
                          {report.resolved
                            ? `${report.removed ? "Removed" : report.hidden ? "Hidden" : "Restored"} · resolved`
                            : report.hidden
                              ? `Hidden · ${report.count} reports`
                              : `${report.count} reports · still visible`}
                        </span>
                        <span className="mt-1 block truncate text-caption text-ink-600">
                          {report.summary}
                        </span>
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        size={16}
                        className="mt-1 shrink-0 text-ink-400"
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {filter === "resolved" && visibleReports.length === 0 && (
              <p className="rounded-card border border-ink-200 bg-white p-4 text-caption text-ink-600">
                No resolved reports.
              </p>
            )}

            {filter !== "resolved" && visibleReports.length > 0 && (
              <p className="mt-3 text-caption leading-5 text-ink-600">
                Items are hidden automatically after 3 reports from different
                buyers. Below 3, they stay visible while you check.
              </p>
            )}
          </>
        )}
      </section>

      {selected && selected.id !== "" ? (
        <section
          aria-labelledby="selected-report-title"
          className={`min-w-0 ${mobileDetail ? "pb-24 lg:pb-0" : "hidden lg:block"}`}
        >
          <div className="-mx-4 -mt-5 mb-4 flex min-h-14 items-center gap-3 bg-ink-900 px-4 text-white lg:hidden">
            <button
              type="button"
              aria-label="Back to reports"
              onClick={() => setMobileDetail(false)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10"
            >
              <ArrowLeft aria-hidden="true" size={18} />
            </button>
            <span className="text-body font-bold">Review report</span>
            <span className="rounded-full bg-warn-100 px-2.5 py-1 text-micro font-bold text-warn-700">
              Admin
            </span>
          </div>

          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="selected-report-title" className="text-h3">
                {selected.listing}
              </h2>
              <p className="mt-1 text-caption text-ink-600">
                {selected.shop} · reported {selected.count} times ·{" "}
                {selected.hidden
                  ? `hidden ${selected.submitted}`
                  : selected.submitted}
              </p>
            </div>
            {!selected.resolved && (
              <div className="hidden gap-2 lg:flex">
                <button
                  type="button"
                  onClick={() =>
                    resolveListing(selected.hidden ? "restore" : "hide")
                  }
                  className="inline-flex h-10 w-32 items-center justify-center rounded-btn border border-ink-200 bg-white px-4 text-body-sm font-bold hover:bg-ink-100"
                >
                  {selected.hidden ? "Restore listing" : "Hide listing"}
                </button>
                <button
                  type="button"
                  onClick={() => resolveListing("remove")}
                  className="inline-flex h-10 w-32 items-center justify-center rounded-btn bg-danger-500 px-4 text-body-sm font-bold text-white hover:bg-danger-600"
                >
                  Remove listing
                </button>
              </div>
            )}
          </div>

          {selected.resolved && (
            <p
              role="status"
              className="mb-3 rounded-card bg-brand-100 p-3 text-caption font-bold text-brand-700"
            >
              {selected.removed
                ? "Listing removed"
                : selected.hidden
                  ? "Listing hidden"
                  : "Listing restored"} · report resolved
            </p>
          )}

          <article className="rounded-card border border-ink-200 bg-white p-4 shadow-card">
            <div className="flex gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <ImageIcon aria-hidden="true" size={19} />
              </span>
              <div className="min-w-0">
                <h3 className="text-body-sm font-bold">{selected.listing}</h3>
                <p className="mt-1 text-caption text-ink-600">
                  {selected.shop} · {selected.price}
                  {selected.previousPrice && ` (was ${selected.previousPrice})`}
                </p>
                {selected.hidden && !selected.removed && (
                  <span className="mt-2 inline-flex rounded-full bg-danger-100 px-2 py-0.5 text-micro font-bold text-danger-600">
                    Hidden from buyers
                  </span>
                )}
                {selected.removed && (
                  <span className="mt-2 inline-flex rounded-full bg-danger-100 px-2 py-0.5 text-micro font-bold text-danger-600">
                    Listing removed
                  </span>
                )}
              </div>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-caption font-bold text-brand-700">
              View listing as posted <ArrowUpRight aria-hidden="true" size={13} />
            </span>
          </article>

          <h3 className="mb-3 mt-5 text-body-sm font-bold">
            {selected.count} reports from different buyers
          </h3>
          <ul className="space-y-3">
            {selected.reports.map((report, index) => (
              <li
                key={`${selected.id}-${index}`}
                className="rounded-card border border-ink-200 bg-white p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="flex items-start gap-2 text-body-sm font-bold">
                    <Flag
                      aria-hidden="true"
                      size={15}
                      className="mt-0.5 shrink-0 text-danger-500"
                    />
                    {report.reason}
                  </p>
                  <span className="shrink-0 text-micro text-ink-600">
                    {report.reportedAt}
                  </span>
                </div>
                <p className="mt-1 pl-6 text-caption text-ink-600">
                  “{report.note}”
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-3 hidden items-center gap-2 rounded-full bg-ink-100 px-3 py-2 text-caption text-ink-600 lg:flex">
            <Store aria-hidden="true" size={14} />
            {selected.shop} · approved shop · 0 earlier removals
          </div>

          {!selected.resolved && (
            <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-ink-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
              <button
                type="button"
                onClick={() =>
                  resolveListing(selected.hidden ? "restore" : "hide")
                }
                className="inline-flex min-h-12 w-full min-w-0 items-center justify-center rounded-btn border border-ink-200 bg-white px-3 text-body-sm font-bold hover:bg-ink-100"
              >
                {selected.hidden ? "Restore listing" : "Hide listing"}
              </button>
              <button
                type="button"
                onClick={() => resolveListing("remove")}
                className="inline-flex min-h-12 w-full min-w-0 items-center justify-center rounded-btn bg-danger-500 px-3 text-body-sm font-bold text-white hover:bg-danger-600"
              >
                Remove listing
              </button>
            </div>
          )}
        </section>
      ) : (
        <div className="hidden min-h-80 items-center justify-center rounded-card border border-ink-200 bg-white text-center text-caption text-ink-600 lg:flex">
          Select a report to review its details.
        </div>
      )}
    </div>
  );
}

function FilterTab({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`min-h-9 rounded-full px-3 text-caption font-bold transition-colors ${
        active
          ? "bg-ink-900 text-white"
          : "border border-ink-200 bg-white text-ink-600 hover:bg-ink-100"
      }`}
    >
      {label}
    </button>
  );
}
