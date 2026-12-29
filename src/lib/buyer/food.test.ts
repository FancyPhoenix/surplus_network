import { describe, expect, it, vi } from "vitest";
import { getDb } from "@/db";
import {
  categoryLabel,
  findSoldOutFoodById,
  foodFiltersHref,
  parseFoodFilters,
} from "./food";

vi.mock("@/db", () => ({ getDb: vi.fn() }));
vi.mock("@/lib/photos", () => ({ attachListingPhotos: async <T>(rows: T) => rows }));

const LISTING_ID = "840fb82b-8d1d-4076-9bc2-c786bd1c30f0";

function mockListingRow(status = "available", isApproved = true) {
  vi.mocked(getDb).mockReturnValue({
    select: () => ({
      from: () => ({
        innerJoin: () => ({
          where: () => ({
            limit: async () => [
              {
                listing: {
                  id: LISTING_ID,
                  shopId: LISTING_ID,
                  name: "Bread",
                  expirationDate: "2028-05-20",
                  kind: "free",
                  price: null,
                  originalPrice: null,
                  quantityLeft: 0,
                  pickupUntil: new Date("2026-12-24T10:00:00Z"),
                  updatedAt: new Date("2026-12-24T09:00:00Z"),
                  allergens: [],
                  soldOutAt: null,
                  status,
                },
                shop: {
                  name: "Shwe Bakery",
                  category: "bakery",
                  address: "Yangon",
                  latitude: null,
                  longitude: null,
                  isApproved,
                },
              },
            ],
          }),
        }),
      }),
    }),
  } as never);
}

describe("home feed filters", () => {
  it("falls back to defaults for missing or unknown values", () => {
    expect(parseFoodFilters({})).toEqual({ tab: "discount", category: "all", query: "" });
    expect(parseFoodFilters({ tab: "weird", category: "spaceship" })).toEqual({
      tab: "discount",
      category: "all",
      query: "",
    });
  });

  it("reads the tab, category and search", () => {
    expect(parseFoodFilters({ tab: "free", category: "bakery", q: "  bread " })).toEqual({
      tab: "free",
      category: "bakery",
      query: "bread",
    });
    expect(parseFoodFilters({ tab: ["free", "discount"] }).tab).toBe("free");
  });

  it("builds short links, leaving out defaults", () => {
    expect(foodFiltersHref({ tab: "discount", category: "all", query: "" })).toBe("/");
    expect(foodFiltersHref({ tab: "free", category: "bakery", query: "milk tea" })).toBe(
      "/?tab=free&category=bakery&q=milk+tea",
    );
  });

  it("turns category slugs into labels", () => {
    expect(categoryLabel("bakery")).toBe("Bakery");
    expect(categoryLabel("unknown")).toBe("");
  });
});

describe("reportable food lookup", () => {
  it("finds sold-out or expired posts so reporting does not 404", async () => {
    mockListingRow("sold_out");
    const listing = await findSoldOutFoodById(LISTING_ID);
    expect(listing?.id).toBe(LISTING_ID);
    expect(listing?.expirationDate).toBe("May 20, 2028");
    expect(listing?.shop.name).toBe("Shwe Bakery");
  });

  it("still rejects archived posts and unapproved shops", async () => {
    mockListingRow("archived");
    expect(await findSoldOutFoodById(LISTING_ID)).toBeNull();

    mockListingRow("available", false);
    expect(await findSoldOutFoodById(LISTING_ID)).toBeNull();

    expect(await findSoldOutFoodById("not-a-uuid")).toBeNull();
  });
});
