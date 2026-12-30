import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listings } from "@/db/schema";
import { getPostAgainDraft } from "./edit-food";
import { getShopOwnerHome } from "./shop-owner-home";

const SHOP_ID = "11111111-1111-4111-8111-111111111111";
const LISTING_ID = "22222222-2222-4222-8222-222222222222";
let selects: unknown[][] = [];
let conditions: SQL[] = [];

vi.mock("@/db", () => ({
  getDb: () => ({
    select: () => {
      const query: Record<string, unknown> = {
        then: (resolve: (value: unknown[]) => unknown) => Promise.resolve(selects.shift() ?? []).then(resolve),
      };
      for (const name of ["from", "innerJoin", "orderBy", "limit"]) query[name] = () => query;
      query.where = (condition: SQL) => {
        conditions.push(condition);
        return query;
      };
      return query;
    },
  }),
}));
vi.mock("@/lib/pickup", () => ({ getShopPickupRequests: async () => [] }));
vi.mock("@/lib/photos", () => ({}));
vi.mock("@/lib/storage", () => ({}));
vi.mock("./context", () => ({ getCurrentShopId: async () => SHOP_ID }));
vi.mock("./onboarding", () => ({
  getSellerState: async () => ({
    stage: "approved", shopId: SHOP_ID, role: "owner", hasLocation: true, rejectionReason: null,
  }),
}));

const post = (changes: object = {}) => ({
  id: LISTING_ID, shopId: SHOP_ID, name: "Bread", kind: "discount", price: "1500.00",
  originalPrice: "3500.00", quantityAvailable: 5, quantityLeft: 1, status: "available",
  pickupUntil: new Date(Date.now() + 3_600_000), updatedAt: new Date(), soldOutAt: null,
  allergens: ["wheat", "sesame"], description: "Fresh", safeToEat: false, ...changes,
});
const home = (live: object[], reports: object[] = [], ended: object[] = [], endedCount = ended.length) => {
  selects = [[{ name: "Shwe Bakery" }], live, ended, [{ ended: endedCount, rescuedToday: 2 }], reports];
  return getShopOwnerHome();
};

beforeEach(() => {
  selects = [];
  conditions = [];
});

describe("seller dashboard", () => {
  it("warns about reports only when a post has open ones", async () => {
    const quiet = await home([post()]);
    expect(quiet.needsAttention).toBeUndefined();
    expect(quiet.liveListings[0]).toMatchObject({ status: "last-one", statusLabel: "Last one" });

    const reported = await home([post({ quantityLeft: 4 })], [{ listingId: LISTING_ID, reason: "unsafe" }]);
    expect(reported.needsAttention).toBeDefined();
    expect(reported.attentionListing?.notice).toMatchObject({
      title: "1 open report",
      detail: expect.stringContaining("Food seemed unsafe or spoiled"),
    });
  });

  it("keeps expired and hidden posts out of Live", async () => {
    const data = await home([post({ id: "d" })], [], [
      post({ id: "a", pickupUntil: new Date(Date.now() - 60_000) }),
      post({ id: "b", status: "archived" }),
      post({ id: "c", quantityLeft: 0, status: "sold_out" }),
    ], 80);
    // conditions: shop, live, ended, …
    const [live, ended] = conditions.slice(1, 3).map((c) => new PgDialect().sqlToQuery(c).sql);
    for (const part of ['"listings"."status" =', '"listings"."quantity_left" >', '"listings"."pickup_until" > now()']) {
      expect(live).toContain(part);
    }
    expect(ended).toContain("not (");
    expect(data.liveListings.map((l) => l.id)).toEqual(["d"]);
    expect(data.endedListings.map((l) => l.statusLabel)).toEqual(["Time ended", "Hidden", "Sold out"]);
    expect(data.endedCount).toBe(80); // all of them, not just those listed
    expect(data.stats).toEqual({ livePosts: 1, itemsLeft: 1, rescuedToday: 2 });
  });

  it("changes a post's updated time on every update", () => {
    expect(listings.updatedAt.onUpdateFn?.()).toBeInstanceOf(Date);
  });
});

describe("post again", () => {
  it("copies the old post, with the amount first posted", async () => {
    selects = [[post({ quantityLeft: 0, expirationDate: "2028-05-20" })]];
    expect(await getPostAgainDraft(LISTING_ID)).toEqual({
      kind: "discount", name: "Bread", expirationDate: "2028-05-20",
      normalPrice: "3,500", yourPrice: "1,500", quantity: 5,
      allergens: ["wheat"], otherAllergens: "sesame", description: "Fresh",
    });
  });

  it("falls back to a blank form for a bad or unknown id", async () => {
    expect(await getPostAgainDraft("nope")).toBeNull();
    expect(await getPostAgainDraft(LISTING_ID)).toBeNull();
  });
});
