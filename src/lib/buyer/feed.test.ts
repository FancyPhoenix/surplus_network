import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitReport } from "@/app/(buyer)/food/[id]/report/actions";
import { shopTypes } from "@/lib/seller/form-shared";
import { categoryLabel, findNearbyFood, parseFoodFilters } from "./food";
import { parseShown, showMoreHref } from "./paging";
import { shopCategoryChips } from "./shops";

const LISTING_ID = "22222222-2222-4222-8222-222222222222";
let rows: unknown[] = [];
let orderedBy: SQL[] = [];
let page: Record<string, number> = {};
const saveReport = vi.hoisted(() => vi.fn(async () => {}));
const hasVerifiedPickupForListing = vi.hoisted(() => vi.fn(async () => true));

vi.mock("@/db", () => ({
  getDb: () => ({
    select: () => {
      const query: Record<string, unknown> = {
        then: (resolve: (value: unknown[]) => unknown) => Promise.resolve(rows).then(resolve),
      };
      for (const name of ["from", "innerJoin", "where"]) query[name] = () => query;
      for (const name of ["limit", "offset"]) {
        query[name] = (value: number) => {
          page[name] = value;
          return query;
        };
      }
      query.orderBy = (...order: SQL[]) => {
        orderedBy = order;
        return query;
      };
      return query;
    },
  }),
}));
vi.mock("@/lib/photos", () => ({ attachListingPhotos: async <T>(items: T) => items }));
vi.mock("@/lib/seller/context", () => ({}));
vi.mock("@/lib/reports", () => ({ saveReport }));
vi.mock("@/lib/pickup", () => ({ hasVerifiedPickupForListing }));
vi.mock("./context", () => ({ getCurrentBuyerId: async () => "buyer-1" }));

const row = (name: string, latitude: string | null, changes: object = {}) => ({
  listing: {
    id: LISTING_ID, shopId: "s", name, kind: "discount", price: "1500.00", originalPrice: "3500.00",
    quantityLeft: 2, status: "available", pickupUntil: new Date(Date.now() + 3_600_000),
    updatedAt: new Date(), soldOutAt: null, allergens: [], ...changes,
  },
  shop: { name: "Shop", category: "mini-mart", address: "Yangon", isApproved: true, latitude, longitude: latitude && "96.1" },
});
const filters = parseFoodFilters({});

beforeEach(() => {
  rows = [];
  orderedBy = [];
  page = {};
  saveReport.mockClear();
  hasVerifiedPickupForListing.mockResolvedValue(true);
});

describe("distance and order", () => {
  it("without a buyer location, gives no distance and keeps newest first", async () => {
    rows = [row("new", "16.9"), row("old", "16.8")];
    const food = await findNearbyFood(filters);
    expect(food.map((f) => [f.name, f.distanceMeters])).toEqual([["new", null], ["old", null]]);
    expect(new PgDialect().sqlToQuery(orderedBy[0]).sql).toBe('"listings"."created_at" desc');
  });

  it("with one, gives distances and has the database sort nearest first, unknown last", async () => {
    rows = [row("near", "16.8"), row("unknown", null)];
    const food = await findNearbyFood(filters, { latitude: 16.8, longitude: 96.1 });
    expect(food.map((f) => f.distanceMeters)).toEqual([0, null]);
    const { sql, params } = new PgDialect().sqlToQuery(orderedBy[0]);
    expect(sql).toContain('"shops"."latitude"');
    expect(sql).toMatch(/asc nulls last$/);
    expect(params).toContain(16.8);
  });

  it("reads only one page from the database", async () => {
    await findNearbyFood(filters);
    expect(page).toEqual({ limit: 50, offset: 0 });
    await findNearbyFood({ ...filters, limit: 100, offset: 50 });
    expect(page).toEqual({ limit: 100, offset: 50 });
  });
});

describe("show more", () => {
  it("reads whole pages within limits", () => {
    expect([undefined, "", "abc", "-5", "1", "100", "101", "99999"].map(parseShown)).toEqual([
      50, 50, 50, 50, 50, 100, 150, 500,
    ]);
  });

  it("adds a page to the link and stops at the limit", () => {
    expect(showMoreHref("/", 50)).toBe("/?show=100");
    expect(showMoreHref("/?tab=free", 100)).toBe("/?tab=free&show=150");
    expect(showMoreHref("/", 500)).toBeNull();
  });
});

it("lets buyers filter by every shop type sellers can choose", () => {
  for (const { slug, label } of shopTypes) {
    expect(parseFoodFilters({ category: slug }).category).toBe(slug);
    expect(categoryLabel(slug)).toBe(label);
    expect(shopCategoryChips.map((chip) => chip.slug)).toContain(slug);
  }
});

describe("reporting", () => {
  const send = () => {
    const form = new FormData();
    form.set("reason", "not-available");
    return submitReport(LISTING_ID, { status: "idle" }, form);
  };

  it.each([
    ["sold-out", { quantityLeft: 0, status: "sold_out" }],
    ["expired", { pickupUntil: new Date(0) }],
  ])("accepts reports about %s food", async (_label, changes) => {
    rows = [row("Bread", "16.8", changes)];
    expect(await send()).toEqual({ status: "sent" });
    expect(saveReport).toHaveBeenCalledWith(
      expect.objectContaining({ listingId: LISTING_ID, reporterId: "buyer-1", reason: "not-available" }),
    );
  });

  it("refuses reports without a verified in-person pickup", async () => {
    rows = [row("Bread", "16.8")];
    hasVerifiedPickupForListing.mockResolvedValue(false);
    expect((await send()).status).toBe("error");
    expect(saveReport).not.toHaveBeenCalled();
  });

  it("refuses reports about hidden food", async () => {
    rows = [row("Bread", "16.8", { status: "archived" })];
    expect((await send()).status).toBe("error");
    expect(saveReport).not.toHaveBeenCalled();
  });
});
