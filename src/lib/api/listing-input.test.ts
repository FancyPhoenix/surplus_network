import { describe, expect, it } from "vitest";
import { toPickupInput } from "@/lib/time";
import { parseListingPayload } from "./listing-input";

const future = () => new Date(Date.now() + 24 * 60 * 60_000);

const base = () => ({
  kind: "free",
  name: "Bread",
  quantity: 2,
  pickupUntil: toPickupInput(future()),
  allergens: ["none"],
  safeToEat: true,
});

describe("listing payload validation", () => {
  it("accepts an omitted or blank expiration date as null", () => {
    expect(parseListingPayload(base())).toMatchObject({
      ok: true,
      value: { expirationDate: null },
    });
    expect(parseListingPayload({ ...base(), expirationDate: "" })).toMatchObject({
      ok: true,
      value: { expirationDate: null },
    });
  });

  it("keeps a valid expiration date and refuses bad or past ones", () => {
    expect(parseListingPayload({ ...base(), expirationDate: "2028-05-20" })).toMatchObject({
      ok: true,
      value: { expirationDate: "2028-05-20" },
    });
    expect(parseListingPayload({ ...base(), expirationDate: "2020-01-01" }).ok).toBe(false);
    expect(parseListingPayload({ ...base(), expirationDate: "2026-02-31" }).ok).toBe(false);
  });
});
