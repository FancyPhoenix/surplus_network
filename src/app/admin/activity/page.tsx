import { Ban, CircleCheck, FlagOff, EyeOff, RotateCcw, ShieldCheck, ShieldMinus, Trash2, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { AdminsOnly } from "@/components/admin/admins-only";
import { listAuditEntries, type AuditAction, type AuditEntry } from "@/lib/admin/audit";
import { getAdminForPage } from "@/lib/auth/admin";

export const metadata: Metadata = { title: "Activity | Surplus Admin" };
export const dynamic = "force-dynamic";

const ICONS: Record<AuditAction, { icon: LucideIcon; tone: string }> = {
  "shop.approved": { icon: CircleCheck, tone: "bg-brand-100 text-brand-700" },
  "shop.rejected": { icon: Ban, tone: "bg-danger-100 text-danger-600" },
  "listing.hidden": { icon: EyeOff, tone: "bg-warn-100 text-warn-700" },
  "listing.removed": { icon: Trash2, tone: "bg-danger-100 text-danger-600" },
  "listing.restored": { icon: RotateCcw, tone: "bg-brand-100 text-brand-700" },
  "report.dismissed": { icon: FlagOff, tone: "bg-ink-100 text-ink-600" },
  "admin.granted": { icon: ShieldCheck, tone: "bg-brand-100 text-brand-700" },
  "admin.revoked": { icon: ShieldMinus, tone: "bg-ink-100 text-ink-600" },
};

const SHOWN = 200;

function dayLabel(iso: string) {
  const day = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return "Today";
  if (day.toDateString() === yesterday.toDateString()) return "Yesterday";
  return day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

/** Audit log: every admin action, newest first, grouped by day. */
export default async function ActivityPage() {
  if (!(await getAdminForPage())) return <AdminsOnly />;

  const entries = await listAuditEntries(SHOWN);
  const days = new Map<string, AuditEntry[]>();
  for (const entry of entries) {
    const label = dayLabel(entry.createdAt);
    days.set(label, [...(days.get(label) ?? []), entry]);
  }

  return (
    <div className="flex max-w-[760px] flex-col gap-5">
      <div>
        <h1 className="text-title">Activity</h1>
        <p className="mt-1 text-caption text-ink-600">
          Every approval, rejection, report decision and admin change, with who made it. Entries
          can’t be edited or deleted from the app.
          {entries.length === SHOWN && ` Showing the latest ${SHOWN}.`}
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-card border border-ink-200 bg-white p-6 text-center">
          <p className="text-body-sm font-bold text-ink-900">Nothing yet</p>
          <p className="mt-1 text-caption text-ink-600">
            Approving or rejecting a shop, handling a report or changing admins will show up here.
          </p>
        </div>
      ) : (
        [...days].map(([day, dayEntries]) => (
          <section key={day} aria-labelledby={`day-${day}`} className="flex flex-col gap-2">
            <h2 id={`day-${day}`} className="text-micro font-bold uppercase tracking-wide text-ink-600">
              {day}
            </h2>
            <ol className="divide-y divide-ink-200 rounded-card border border-ink-200 bg-white">
              {dayEntries.map((entry) => {
                const { icon: Icon, tone } = ICONS[entry.action] ?? ICONS["admin.revoked"];
                return (
                  <li key={entry.id} className="flex items-center gap-3 px-4 py-3">
                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${tone}`}>
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-body-sm text-ink-900">
                        <span className="font-bold">{entry.actorName}</span>{" "}
                        <span className="text-ink-600">{entry.actionLabel.toLowerCase()}</span>{" "}
                        <span className="font-bold">{entry.targetLabel ?? "(unknown)"}</span>
                      </p>
                      {entry.details && (
                        <p className="mt-0.5 text-caption text-ink-600">{entry.details}</p>
                      )}
                    </div>
                    <time
                      dateTime={entry.createdAt}
                      className="shrink-0 text-caption text-ink-400"
                      title={new Date(entry.createdAt).toLocaleString("en-GB")}
                    >
                      {new Date(entry.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                    </time>
                  </li>
                );
              })}
            </ol>
          </section>
        ))
      )}
    </div>
  );
}
