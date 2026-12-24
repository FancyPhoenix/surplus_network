import { describe, expect, it } from "vitest";
import { discountSummary, formatKs, parseKs } from "@/lib/seller/form-shared";
import { discountPercent, formatDistance, formatKyat } from "./format";

describe("prices and distances", () => {
  it("formats kyat and distances like the designs", () => {
    expect(formatKyat(1500)).toBe("1,500 Ks");
    expect(formatDistance(350)).toBe("350 m");
    expect(formatDistance(1200)).toBe("1.2 km");
    expect(formatDistance(2000)).toBe("2 km");
  });

  it("works out the discount badge", () => {
    expect(discountPercent(1500, 3500)).toBe(57);
    expect(discountPercent(1200, 2500)).toBe(52);
  });

  it("reads and formats typed prices in the seller form", () => {
    expect(parseKs("3,500")).toBe(3500);
    expect(parseKs("")).toBe(0);
    expect(formatKs("3500")).toBe("3,500");
    expect(formatKs("abc")).toBe("");
  });

  it("only shows the savings pill for a real discount", () => {
    expect(discountSummary("3,500", "1,500")).toBe("57% off — buyers save 2,000 Ks");
    expect(discountSummary("1,500", "1,500")).toBeNull();
    expect(discountSummary("1,500", "2,000")).toBeNull();
    expect(discountSummary("", "1,000")).toBeNull();
  });
});
