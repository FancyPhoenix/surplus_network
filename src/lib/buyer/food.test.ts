import { describe, expect, it, vi } from "vitest";
import { categoryLabel, foodFiltersHref, parseFoodFilters } from "./food";

vi.mock("@/db", () => ({ getDb: () => ({}) }));
vi.mock("@/lib/photos", () => ({ attachListingPhotos: async <T>(rows: T) => rows }));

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
