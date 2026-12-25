import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { findSoldOutFoodById, getListingsForShop } from "./food";
import { shopRepository } from "./shops";

const SHOP_ID = "11111111-1111-4111-8111-111111111111";
const LISTING_ID = "22222222-2222-4222-8222-222222222222";
let selects: unknown[][] = [];
let conditions: SQL[] = [];
let ownShop = false;

vi.mock("@/db", () => ({
  getDb: () => ({
    select: () => {
      const query: Record<string, unknown> = {
        then: (resolve: (value: unknown[]) => unknown) => Promise.resolve(selects.shift() ?? []).then(resolve),
      };
      for (const name of ["from", "innerJoin", "limit"]) query[name] = () => query;
      query.where = (condition: SQL) => {
        conditions.push(condition);
        return query;
      };
      return query;
    },
  }),
}));
vi.mock("@/lib/photos", () => ({
  attachListingPhotos: async <T>(rows: T) => rows,
  shopPhotoUrl: async () => null,
}));
vi.mock("@/lib/seller/context", () => ({ isCurrentShop: async () => ownShop }));

const shop = (isApproved: boolean) => ({
  id: SHOP_ID, name: "Shwe Bakery", category: "bakery", address: "Yangon", isApproved,
  latitude: null, longitude: null, photoUrl: null,
});
const listing = (changes: object) => ({
  id: LISTING_ID, shopId: SHOP_ID, name: "Bread", kind: "free", price: null, originalPrice: null,
  quantityLeft: 2, status: "available", pickupUntil: new Date(Date.now() + 3_600_000),
  updatedAt: new Date(), soldOutAt: null, allergens: [], ...changes,
});

beforeEach(() => {
  selects = [];
  conditions = [];
  ownShop = false;
});

describe("what buyers can see", () => {
  it("lists only food that is on offer on a shop's page", async () => {
    await getListingsForShop(SHOP_ID);
    const { sql, params } = new PgDialect().sqlToQuery(conditions[0]);
    expect(sql).toContain('"listings"."status" =');
    expect(sql).toContain('"listings"."quantity_left" >');
    expect(sql).toContain('"listings"."pickup_until" > now()');
    expect(params).toContain("available");
  });

  it("marks expired food as ended, but not live or sold-out food", async () => {
    const ended = async (changes: object) => {
      selects = [[{ listing: listing(changes), shop: shop(true) }]];
      return (await findSoldOutFoodById(LISTING_ID))?.ended;
    };
    expect(await ended({ pickupUntil: new Date(Date.now() - 60_000) })).toBe(true);
    expect(await ended({})).toBe(false);
    expect(await ended({ quantityLeft: 0, status: "sold_out" })).toBe(false);
  });

  it("shows an unapproved shop only to its own team", async () => {
    selects = [[shop(false)]];
    expect(await shopRepository.getProfile(SHOP_ID)).toBeUndefined();
    ownShop = true;
    selects = [[shop(false)]];
    expect((await shopRepository.getProfile(SHOP_ID))?.name).toBe("Shwe Bakery");
    ownShop = false;
    selects = [[shop(true)]];
    expect((await shopRepository.getProfile(SHOP_ID))?.name).toBe("Shwe Bakery");
  });
});
