import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/admin/reports/[id]/resolve/route";
import { groupReports, type RawReport } from "@/components/admin/reports-review";
import { adminAuditLog, listings, reports } from "@/db/schema";
import { isHiddenByReports, saveReport } from "./reports";

/** Rows returned by each select, in order; and what was written to each table. */
let selects: unknown[][] = [];
let inserts: { table: unknown; row: Record<string, unknown> }[] = [];
let updates: { table: unknown; row: Record<string, unknown> }[] = [];
let updatedRows: unknown[] = [];

vi.mock("@/db", () => {
  const chain = (rows: () => unknown[]) => {
    const query: Record<string, unknown> = {
      then: (resolve: (value: unknown[]) => unknown) => Promise.resolve(rows()).then(resolve),
    };
    for (const name of ["from", "innerJoin", "where", "limit", "for", "returning"]) query[name] = () => query;
    return query;
  };
  const db = {
    select: () => chain(() => selects.shift() ?? []),
    insert: (table: unknown) => ({
      values: async (row: Record<string, unknown>) => void inserts.push({ table, row }),
    }),
    update: (table: unknown) => ({
      set: (row: Record<string, unknown>) => {
        updates.push({ table, row });
        return chain(() => updatedRows);
      },
    }),
    transaction: (run: (tx: unknown) => unknown) => run(db),
  };
  return { getDb: () => db };
});

vi.mock("@/lib/auth/admin", () => ({ requireAdmin: async () => ({ userId: "admin", name: "Admin" }) }));
vi.mock("@/lib/photos", () => ({}));
vi.mock("@/lib/storage", () => ({}));

const report = { listingId: "l", listingLabel: "Bread (Shop)", reporterId: "b", reason: "unsafe", details: null } as const;
const insertsInto = (table: unknown) => inserts.filter((insert) => insert.table === table);

beforeEach(() => {
  selects = [];
  inserts = [];
  updates = [];
  updatedRows = [{ id: "l" }];
});

describe("saving a report", () => {
  it("keeps the post visible below 3 buyers", async () => {
    selects = [[{ id: "l" }], [], [{ buyers: 2 }]];
    await saveReport(report);
    expect(insertsInto(reports)).toHaveLength(1);
    expect(updates).toEqual([]);
  });

  it("hides the post at 3 buyers and records it", async () => {
    selects = [[{ id: "l" }], [], [{ buyers: 3 }]];
    await saveReport(report);
    expect(updates).toEqual([{ table: listings, row: { status: "archived" } }]);
    expect(insertsInto(adminAuditLog)[0].row).toMatchObject({ actorId: null, action: "listing.hidden" });
  });

  it("records nothing when the post was already off sale", async () => {
    selects = [[{ id: "l" }], [], [{ buyers: 4 }]];
    updatedRows = [];
    await saveReport(report);
    expect(insertsInto(adminAuditLog)).toEqual([]);
  });

  it("ignores a repeat report from the same buyer", async () => {
    selects = [[{ id: "l" }], [{ id: "earlier" }]];
    await saveReport(report);
    expect(inserts).toEqual([]);
    expect(updates).toEqual([]);
  });
});

it("stops shops from republishing posts hidden by reports", async () => {
  selects = [[{ id: "r" }]]; // an admin hid it
  expect(await isHiddenByReports("l")).toBe(true);
  selects = [[], [{ buyers: 3 }]]; // hidden automatically
  expect(await isHiddenByReports("l")).toBe(true);
  selects = [[], [{ buyers: 1 }]];
  expect(await isHiddenByReports("l")).toBe(false);
});

describe("dismissing a report", () => {
  const dismiss = (listingStatus: string) => {
    selects = [[{ listingId: "l", reason: "price", listingName: "Bread", shopName: "Shop", listingStatus }]];
    return POST(
      new Request("http://test", { method: "POST", body: JSON.stringify({ action: "dismiss" }) }),
      { params: Promise.resolve({ id: "22222222-2222-4222-8222-222222222222" }) },
    );
  };

  it.each(["available", "sold_out"])("closes it and leaves a post that is %s alone", async (status) => {
    expect((await dismiss(status)).status).toBe(200);
    expect(updates).toEqual([
      { table: reports, row: { resolvedAt: expect.any(Date), resolvedAction: "dismiss" } },
    ]);
    expect(insertsInto(adminAuditLog)[0].row).toMatchObject({ action: "report.dismissed" });
  });

  it("refuses when the post has been hidden meanwhile", async () => {
    expect((await dismiss("archived")).status).toBe(409);
    expect(updates).toEqual([]);
  });
});

describe("admin report list", () => {
  const raw = (id: string, changes: Partial<RawReport> = {}): RawReport => ({
    id, listingId: "l", reporterId: id, reason: "unsafe", createdAt: "2026-12-25T10:00:00Z",
    listingStatus: "available", resolvedAt: null, resolvedAction: null, ...changes,
  });

  it("shows automatically hidden posts as hidden and open", () => {
    const [group] = groupReports(["1", "2", "3"].map((id) => raw(id, { listingStatus: "archived" })));
    expect(group).toMatchObject({ count: 3, hidden: true, resolved: false });
    expect(groupReports([raw("1")])[0]).toMatchObject({ hidden: false, resolved: false });
  });

  it("labels a post by the latest decision", () => {
    const [group] = groupReports([
      raw("2", { resolvedAt: "2026-12-25T12:00:00Z", resolvedAction: "dismiss" }),
      raw("1", { resolvedAt: "2026-12-25T11:00:00Z", resolvedAction: "hide" }),
    ]);
    expect(group).toMatchObject({ resolved: true, dismissed: true, hidden: false });
  });

  it("keeps new reports on a restored post open", () => {
    const groups = groupReports([
      raw("1", { resolvedAt: "2026-12-25T11:00:00Z", resolvedAction: "restore" }),
      raw("2"),
    ]);
    expect(groups.map(({ resolved, reportIds }) => [resolved, reportIds])).toEqual(
      expect.arrayContaining([[true, ["1"]], [false, ["2"]]]),
    );
  });
});
