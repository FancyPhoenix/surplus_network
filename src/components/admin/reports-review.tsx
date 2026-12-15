"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Flag,
  Image as ImageIcon,
  Store,
} from "lucide-react";

type Report = {
  id: string;
  listing: string;
  shop: string;
  submitted: string;
  count: number;
  hidden: boolean;
  summary: string;
  price: string;
  previousPrice?: string;
  reports: { reason: string; note: string }[];
};

const reports: Report[] = [
  {
    id: "fried-noodle-box",
    listing: "Fried noodle box",
    shop: "Shwe Bakery",
    submitted: "25 min ago",
    count: 3,
    hidden: true,
    summary: "Wrong price ×2 · Unsafe food ×1",
    price: "1,000 Ks",
    previousPrice: "2,200 Ks",
    reports: [
      {
        reason: "Wrong price, or the discount wasn’t real",
        note: "They charged 2,000 Ks, not 1,000.",
      },
      {
        reason: "Wrong price, or the discount wasn’t real",
        note: "The listed price did not match the price at the shop.",
      },
      {
        reason: "Unsafe or spoiled food",
        note: "The noodles smelled sour.",
      },
    ],
  },
  {
    id: "chicken-rice-set",
    listing: "Chicken rice set",
    shop: "Happy Mart",
    submitted: "1 h ago",
    count: 2,
    hidden: false,
    summary: "Food wasn’t there ×2",
    price: "2,500 Ks",
    reports: [
      {
        reason: "The food wasn’t available",
        note: "I arrived for pickup, but the item was no longer available.",
      },
      {
        reason: "The food wasn’t available",
        note: "The shop said this item had already been collected.",
      },
    ],
  },
];

type Filter = "hidden" | "open" | "resolved";

export function ReportsReview() {
  const [filter, setFilter] = useState<Filter>("hidden");
  const [selectedId, setSelectedId] = useState(reports[0].id);

  const visibleReports =
    filter === "hidden"
      ? reports.filter((report) => report.hidden)
      : filter === "open"
        ? reports
        : [];
  const selected = reports.find((report) => report.id === selectedId);

  function chooseFilter(nextFilter: Filter) {
    setFilter(nextFilter);
    const nextReports =
      nextFilter === "hidden"
        ? reports.filter((report) => report.hidden)
        : nextFilter === "open"
          ? reports
          : [];
    if (!nextReports.some((report) => report.id === selectedId)) {
      setSelectedId(nextReports[0]?.id ?? "");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(300px,340px)_minmax(0,1fr)] lg:gap-7">
      <section aria-labelledby="reports-title">
        <div className="mb-4">
          <h1 id="reports-title" className="text-title">
            Reports
          </h1>
          <p className="mt-1 text-caption text-ink-600">
            2 open · newest first
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter reports"
          className="mb-3 flex flex-wrap gap-2"
        >
          <FilterTab
            active={filter === "hidden"}
            label="Hidden (1)"
            onClick={() => chooseFilter("hidden")}
          />
          <FilterTab
            active={filter === "open"}
            label="All open (2)"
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
                onClick={() => setSelectedId(report.id)}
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
                        report.hidden
                          ? "bg-danger-100 text-danger-600"
                          : "bg-warn-100 text-warn-700"
                      }`}
                    >
                      {report.hidden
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

        {filter !== "resolved" && (
          <p className="mt-3 text-caption leading-5 text-ink-600">
            Items are hidden automatically after 3 reports from different
            buyers. Below 3, they stay visible while you check.
          </p>
        )}

        {filter === "resolved" && (
          <p className="rounded-card border border-ink-200 bg-white p-4 text-caption text-ink-600">
            No resolved reports in this demo.
          </p>
        )}
      </section>

      {selected && filter !== "resolved" ? (
        <section aria-labelledby="selected-report-title" className="min-w-0">
          <div className="mb-4">
            <h2 id="selected-report-title" className="text-h3">
              {selected.listing}
            </h2>
            <p className="mt-1 text-caption text-ink-600">
              {selected.shop} · reported {selected.count} times ·{" "}
              {selected.hidden ? `hidden ${selected.submitted}` : selected.submitted}
            </p>
          </div>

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
                {selected.hidden && (
                  <span className="mt-2 inline-flex rounded-full bg-danger-100 px-2 py-0.5 text-micro font-bold text-danger-600">
                    Hidden from buyers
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
                <p className="flex items-start gap-2 text-body-sm font-bold">
                  <Flag
                    aria-hidden="true"
                    size={15}
                    className="mt-0.5 shrink-0 text-danger-500"
                  />
                  {report.reason}
                </p>
                <p className="mt-1 pl-6 text-caption text-ink-600">
                  “{report.note}”
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex items-center gap-2 rounded-full bg-ink-100 px-3 py-2 text-caption text-ink-600">
            <Store aria-hidden="true" size={14} />
            {selected.shop} · approved shop · 0 earlier removals
          </div>
        </section>
      ) : (
        <div className="hidden min-h-80 items-center justify-center rounded-card border border-ink-200 bg-white text-center text-caption text-ink-600 lg:flex">
          Select an open report to review its details.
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
