import { describe, expect, it } from "vitest";
import {
  dateValue,
  integerBetween,
  isSellingKind,
  isUuid,
  nonNegativeNumber,
  optionalText,
  requiredText,
  stringArray,
} from "./validation";

describe("request validation", () => {
  it("requiredText trims and enforces length", () => {
    expect(requiredText("  Bread  ")).toBe("Bread");
    expect(requiredText("   ")).toBeNull();
    expect(requiredText(42)).toBeNull();
    expect(requiredText("x".repeat(201))).toBeNull();
    expect(requiredText("abc", 2)).toBeNull();
  });

  it("optionalText tells omitted (undefined) from invalid (null)", () => {
    expect(optionalText(undefined)).toBeUndefined();
    expect(optionalText(null)).toBeUndefined();
    expect(optionalText(" note ")).toBe("note");
    expect(optionalText(5)).toBeNull();
    expect(optionalText("x".repeat(11), 10)).toBeNull();
  });

  it("numbers must be finite, non-negative or within range", () => {
    expect(nonNegativeNumber("1500")).toBe(1500);
    expect(nonNegativeNumber(-1)).toBeNull();
    expect(nonNegativeNumber("")).toBeNull();
    expect(nonNegativeNumber(Number.NaN)).toBeNull();
    expect(integerBetween("4", 0, 10)).toBe(4);
    expect(integerBetween(4.5, 0, 10)).toBeNull();
    expect(integerBetween(11, 0, 10)).toBeNull();
  });

  it("stringArray trims items and rejects bad ones", () => {
    expect(stringArray([" milk ", "egg"])).toEqual(["milk", "egg"]);
    expect(stringArray(["ok", ""])).toBeNull();
    expect(stringArray(["ok", 1])).toBeNull();
    expect(stringArray("milk")).toBeNull();
    expect(stringArray(["a", "b", "c"], 2)).toBeNull();
  });

  it("recognises ids, dates and selling kinds", () => {
    expect(isUuid("840fb82b-8d1d-4076-9bc2-c786bd1c30f0")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(dateValue("2026-12-24T10:00:00Z")?.toISOString()).toBe("2026-12-24T10:00:00.000Z");
    expect(dateValue("someday")).toBeNull();
    expect(isSellingKind("free")).toBe(true);
    expect(isSellingKind("gift")).toBe(false);
  });
});
