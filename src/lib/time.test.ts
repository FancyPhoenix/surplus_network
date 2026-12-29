import { describe, expect, it } from "vitest";
import {
  formatExpirationDate,
  formatShopDateTime,
  formatShopTime,
  parseExpirationDate,
  parsePickupTime,
  readExpirationDate,
  readPickupTime,
  shopDayLabel,
  startOfShopDay,
  toPickupInput,
} from "./time";

// 8:30 PM in Yangon.
const EVENING = new Date("2026-12-25T14:00:00Z");
const NOW = new Date("2026-12-25T10:00:00Z");

describe("Myanmar shop time", () => {
  it("shows Myanmar time whatever the server's time zone", () => {
    expect(formatShopTime(EVENING)).toBe("8:30 PM");
    expect(formatShopDateTime(EVENING, NOW)).toBe("8:30 PM");
    expect(formatShopDateTime(new Date("2026-12-27T14:00:00Z"), NOW)).toBe("Dec 27, 8:30 PM");
  });

  it("changes day at midnight in Myanmar, not UTC", () => {
    expect(startOfShopDay(EVENING).toISOString()).toBe("2026-12-24T17:30:00.000Z");
    expect(shopDayLabel(new Date("2026-12-25T17:29:00Z"), NOW)).toBe("Today");
    expect(shopDayLabel(new Date("2026-12-25T17:30:00Z"), NOW)).toBe("Tomorrow");
    expect(shopDayLabel(new Date("2026-12-24T17:00:00Z"), NOW)).toBe("Dec 24");
  });

  it("reads the picker as Myanmar time and round-trips it", () => {
    expect(parsePickupTime("2026-12-25T20:30")).toEqual(EVENING);
    expect(parsePickupTime(toPickupInput(EVENING))).toEqual(EVENING);
    expect(parsePickupTime("2026-12-25T14:00:00.000Z")).toEqual(EVENING);
  });

  it.each(["Today, 8:30 PM", "Dec 25, 08:30 PM", "", "2026-02-31T10:00", "2026-12-25T25:00", null])(
    "refuses %s instead of guessing",
    (value) => expect(parsePickupTime(value)).toBeNull(),
  );

  it("refuses times that have passed", () => {
    expect(readPickupTime("2026-12-25T20:30", NOW)).toEqual({ ok: true, date: EVENING });
    expect(readPickupTime("2026-12-25T16:30", NOW).ok).toBe(false);
  });

  it("treats an omitted expiration date as optional and accepts today or later", () => {
    expect(readExpirationDate(undefined, NOW)).toEqual({ ok: true, date: null });
    expect(readExpirationDate("", NOW)).toEqual({ ok: true, date: null });
    expect(readExpirationDate(null, NOW)).toEqual({ ok: true, date: null });
    expect(readExpirationDate("2026-12-25", NOW)).toEqual({ ok: true, date: "2026-12-25" });
    // Myanmar is already Dec 26 at 16:30 UTC, even though UTC is still Dec 25.
    expect(readExpirationDate("2026-12-25", EVENING)).toEqual({ ok: true, date: "2026-12-25" });
    expect(readExpirationDate("2026-12-30", NOW)).toEqual({ ok: true, date: "2026-12-30" });
    expect(readExpirationDate("2026-12-24", NOW).ok).toBe(false);
  });

  it.each(["2026-02-31", "Dec 30", "2026/12/30", "2026-12-25T10:00", 42])(
    "refuses expiration date %s instead of guessing",
    (value) => expect(parseExpirationDate(value)).toBeNull(),
  );

  it("formats expiration dates in Myanmar time", () => {
    expect(formatExpirationDate("2026-12-25", NOW)).toBe("today");
    expect(formatExpirationDate("2026-12-26", NOW)).toBe("tomorrow");
    expect(formatExpirationDate("2026-12-30", NOW)).toBe("Dec 30");
    expect(formatExpirationDate("2027-01-02", NOW)).toBe("Jan 2, 2027");
  });
});
