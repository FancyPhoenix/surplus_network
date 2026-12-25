import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { adminAuditLog } from "@/db/schema";

/** Everything an admin can do that gets recorded. */
export const AUDIT_ACTIONS = {
  "shop.approved": "Approved shop",
  "shop.rejected": "Rejected shop",
  "listing.hidden": "Hid listing",
  "listing.removed": "Removed listing",
  "listing.restored": "Restored listing",
  "report.dismissed": "Dismissed report",
  "admin.granted": "Made admin",
  "admin.revoked": "Removed admin",
} as const;

export type AuditAction = keyof typeof AUDIT_ACTIONS;

type Db = ReturnType<typeof getDb>;
/** The database, or a transaction, so the entry is saved together with the change. */
type Writer = Pick<Db, "insert">;

export type AuditEntryInput = {
  /** userId is null for the setup script (npm run admin:add), which has no signed-in admin. */
  actor: { userId: string | null; name: string };
  action: AuditAction;
  targetType: "shop" | "listing" | "admin";
  targetId: string | null;
  /** The target's name now; kept even if the target is deleted later. */
  targetLabel: string | null;
  details?: string | null;
};

/**
 * Records an admin action. Call it inside the same transaction as the change:
 * if the entry can't be saved, the change is cancelled too, so nothing an
 * admin does goes unrecorded.
 */
export async function logAdminAction(writer: Writer, entry: AuditEntryInput) {
  await writer.insert(adminAuditLog).values({
    actorId: entry.actor.userId,
    actorName: entry.actor.name.slice(0, 160),
    action: entry.action,
    targetType: entry.targetType,
    targetId: entry.targetId,
    targetLabel: entry.targetLabel?.slice(0, 300) ?? null,
    details: entry.details ?? null,
  });
}

export type AuditEntry = {
  id: string;
  actorName: string;
  action: AuditAction;
  actionLabel: string;
  targetType: string;
  targetLabel: string | null;
  details: string | null;
  createdAt: string;
};

/** Most recent entries first. */
export async function listAuditEntries(limit = 200): Promise<AuditEntry[]> {
  const rows = await getDb()
    .select()
    .from(adminAuditLog)
    .orderBy(desc(adminAuditLog.createdAt))
    .limit(limit);

  return rows.map((row) => ({
    id: row.id,
    actorName: row.actorName,
    action: row.action as AuditAction,
    actionLabel: AUDIT_ACTIONS[row.action as AuditAction] ?? row.action,
    targetType: row.targetType,
    targetLabel: row.targetLabel,
    details: row.details,
    createdAt: row.createdAt.toISOString(),
  }));
}
