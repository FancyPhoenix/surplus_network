import { describe, expect, it } from "vitest";
import {
  generatePickupTokens,
  isPickupVerified,
  isSixDigitToken,
  normalizeToken,
  PICKUP_TOKEN_LENGTH,
} from "./pickup-tokens";

describe("pickup tokens", () => {
  it("generates two different 6-digit numeric codes", () => {
    for (let i = 0; i < 100; i++) {
      const { buyerToken, shopToken } = generatePickupTokens();
      expect(buyerToken).toHaveLength(PICKUP_TOKEN_LENGTH);
      expect(shopToken).toHaveLength(PICKUP_TOKEN_LENGTH);
      expect(isSixDigitToken(buyerToken)).toBe(true);
      expect(isSixDigitToken(shopToken)).toBe(true);
      expect(buyerToken).not.toBe(shopToken);
    }
  });

  it("can generate leading-zero codes", () => {
    expect(isSixDigitToken("000000")).toBe(true);
    expect(isSixDigitToken("042319")).toBe(true);
  });

  it("rejects anything that is not exactly six digits", () => {
    for (const value of [
      "",
      "12345",
      "1234567",
      "12345a",
      "12 456",
      "١٢٣٤٥٦",
      -123456,
      123456,
      null,
      undefined,
    ]) {
      expect(isSixDigitToken(value)).toBe(false);
      expect(normalizeToken(value)).toBeNull();
    }
  });

  it("trims whitespace before validating", () => {
    expect(normalizeToken("  123456 \n")).toBe("123456");
  });

  it("verifies a pickup only when both sides matched their codes", () => {
    const at = new Date("2026-12-30T10:00:00Z");
    expect(
      isPickupVerified({ shopConfirmedAt: at, buyerConfirmedAt: at, verifiedAt: at }),
    ).toBe(true);
    expect(
      isPickupVerified({ shopConfirmedAt: at, buyerConfirmedAt: null, verifiedAt: null }),
    ).toBe(false);
    expect(
      isPickupVerified({ shopConfirmedAt: null, buyerConfirmedAt: at, verifiedAt: null }),
    ).toBe(false);
    expect(
      isPickupVerified({ shopConfirmedAt: at, buyerConfirmedAt: at, verifiedAt: null }),
    ).toBe(false);
  });
});
