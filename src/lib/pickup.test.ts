import { beforeEach, describe, expect, it, vi } from "vitest";

let selects: unknown[][] = [];
let inserts: { table: unknown; row: Record<string, unknown> }[] = [];
let updates: Record<string, unknown>[] = [];

vi.mock("@/db", () => {
  const chain = (rows: () => unknown[]) => {
    const query: Record<string, unknown> = {
      then: (resolve: (value: unknown[]) => unknown) => Promise.resolve(rows()).then(resolve),
    };
    for (const name of ["from", "where", "limit", "for", "returning"]) query[name] = () => query;
    return query;
  };
  const db = {
    select: () => chain(() => selects.shift() ?? []),
    insert: (table: unknown) => ({
      values: async (row: Record<string, unknown>) => {
        inserts.push({ table, row });
        return { returning: async () => [{ id: "order-1" }] };
      },
    }),
    update: () => ({
      set: (row: Record<string, unknown>) => {
        updates.push(row);
        return chain(() => []);
      },
    }),
    transaction: (run: (tx: unknown) => unknown) => run(db),
  };
  return { getDb: () => db };
});

import { markListingSoldOutWithToken, parsePickupQuantity } from "./pickup";

const LISTING_ID = "11111111-1111-4111-8111-111111111111";
const SHOP_ID = "22222222-2222-4222-8222-222222222222";
const BUYER_TOKEN = "123456";

const listingRow = (quantityLeft: number) => ({
  id: LISTING_ID,
  shopId: SHOP_ID,
  name: "Bread bag",
  status: "available",
  quantityLeft,
  pickupUntil: new Date(Date.now() + 3_600_000),
  kind: "discount",
  price: "2500.00",
  updatedAt: new Date(),
});

const verificationRow = {
  id: "verification-1",
  listingId: LISTING_ID,
  buyerId: "33333333-3333-4333-8333-333333333333",
  buyerToken: BUYER_TOKEN,
  shopToken: "654321",
  shopConfirmedAt: null,
  buyerConfirmedAt: null,
  verifiedAt: null,
  orderId: null,
};

function queueSelects(quantityLeft: number) {
  selects = [
    [{ id: LISTING_ID }],
    [listingRow(quantityLeft)],
    [verificationRow],
    [], // not a shop member
  ];
}

beforeEach(() => {
  selects = [];
  inserts = [];
  updates = [];
});

describe("parsePickupQuantity", () => {
  it("defaults to one item and accepts valid whole numbers", () => {
    expect(parsePickupQuantity(undefined, 5)).toEqual({ ok: true, quantity: 1 });
    expect(parsePickupQuantity("3", 5)).toEqual({ ok: true, quantity: 3 });
    expect(parsePickupQuantity(5, 5)).toEqual({ ok: true, quantity: 5 });
  });

  it.each([0, -1, 6, 1.5, "", "abc", "2.5", null])(
    "rejects invalid quantity %s for 5 available items",
    (value) => {
      const result = parsePickupQuantity(value, 5);
      expect(result.ok).toBe(false);
    },
  );
});

describe("confirming a pickup with a chosen quantity", () => {
  it("deducts only the selected number of items and keeps the post available", async () => {
    queueSelects(5);
    const result = await markListingSoldOutWithToken({
      listingId: LISTING_ID,
      shopId: SHOP_ID,
      buyerToken: BUYER_TOKEN,
      quantity: "2",
    });

    expect(result).toEqual({
      ok: true,
      data: {
        verified: false,
        listingName: "Bread bag",
        quantitySold: 2,
        quantityLeft: 3,
      },
    });
    expect(updates[1]).toMatchObject({
      quantityLeft: 3,
      status: "available",
      soldOutAt: null,
    });
  });

  it("marks the post sold out only when the last item is taken", async () => {
    queueSelects(5);
    const result = await markListingSoldOutWithToken({
      listingId: LISTING_ID,
      shopId: SHOP_ID,
      buyerToken: BUYER_TOKEN,
      quantity: 5,
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.quantityLeft).toBe(0);
    expect(updates[1]).toMatchObject({ quantityLeft: 0, status: "sold_out" });
    expect(updates[1].soldOutAt).toBeInstanceOf(Date);
  });

  it("rejects a quantity above what is left without changing the listing", async () => {
    queueSelects(5);
    const result = await markListingSoldOutWithToken({
      listingId: LISTING_ID,
      shopId: SHOP_ID,
      buyerToken: BUYER_TOKEN,
      quantity: 6,
    });

    expect(result).toEqual({
      ok: false,
      message: "Choose a quantity between 1 and 5.",
    });
    expect(updates).toEqual([]);
  });
});
