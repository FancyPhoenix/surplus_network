import { describe, expect, it, vi } from "vitest";
import { DISPLAY_NAME_MAX, initialsFor, normalizeDisplayName } from "./profile";

vi.mock("@/db", () => ({ getDb: () => ({}) }));
vi.mock("@/lib/auth/server", () => ({ auth: { getSession: async () => ({ data: null }) } }));

describe("avatar initials", () => {
  it("uses the first letter of up to two words", () => {
    expect(initialsFor("Htet Yee", "x@y.com")).toBe("HY");
    expect(initialsFor("Thura Htet Aung", "x@y.com")).toBe("TH");
  });

  it("uses one letter for a one-word name, on buyer and admin alike", () => {
    expect(initialsFor("htetyy80", "htetyy80@gmail.com")).toBe("H");
  });

  it("falls back to the email's local part, never its domain", () => {
    expect(initialsFor("", "htet.yee@gmail.com")).toBe("HY");
    expect(initialsFor("  ", "mina@gmail.com")).toBe("M");
    expect(initialsFor("", "")).toBe("?");
  });
});

describe("display name", () => {
  it("trims and collapses spaces", () => {
    expect(normalizeDisplayName("  Htet   Yee ")).toBe("Htet Yee");
  });

  it("accepts Burmese names", () => {
    expect(normalizeDisplayName("ထက်ရည်")).toBe("ထက်ရည်");
  });

  it("rejects empty, too long, control characters and non-text", () => {
    expect(normalizeDisplayName("   ")).toBeNull();
    expect(normalizeDisplayName("x".repeat(DISPLAY_NAME_MAX + 1))).toBeNull();
    expect(normalizeDisplayName("bad\u0000name")).toBeNull();
    expect(normalizeDisplayName(42)).toBeNull();
  });
});
