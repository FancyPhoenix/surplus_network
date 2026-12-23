import { afterEach, describe, expect, it, vi } from "vitest";
import { reverseGeocodeLabel } from "./location-label";

function answer(body: unknown, ok = true) {
  return vi.fn<(url: URL | string) => Promise<Response>>(async () => ({ ok, json: async () => body }) as Response);
}

afterEach(() => vi.unstubAllGlobals());

// Each test uses different coordinates: answers are cached per location.
describe("reverseGeocodeLabel", () => {
  it("builds 'area, city' and drops words like Province", async () => {
    vi.stubGlobal("fetch", answer({ address: { suburb: "Tha Sut", province: "Chiang Rai Province" } }));
    expect(await reverseGeocodeLabel(20.044, 99.87729)).toBe("Tha Sut, Chiang Rai");
  });

  it("does not repeat a name that is both area and city", async () => {
    vi.stubGlobal("fetch", answer({ address: { suburb: "Yangon", city: "Yangon" } }));
    expect(await reverseGeocodeLabel(16.8, 96.15)).toBe("Yangon");
  });

  it("rounds coordinates to about 10 m before sending them", async () => {
    const fetch = answer({ address: { suburb: "Sanchaung", city: "Yangon" } });
    vi.stubGlobal("fetch", fetch);
    await reverseGeocodeLabel(16.80123456, 96.13987654);
    const url = new URL(String(fetch.mock.calls[0][0]));
    expect(url.searchParams.get("lat")).toBe("16.8012");
    expect(url.searchParams.get("lon")).toBe("96.1399");
  });

  it("looks a place up only once", async () => {
    const fetch = answer({ address: { suburb: "Kamaryut", city: "Yangon" } });
    vi.stubGlobal("fetch", fetch);
    expect(await reverseGeocodeLabel(16.83, 96.13)).toBe("Kamaryut, Yangon");
    expect(await reverseGeocodeLabel(16.83, 96.13)).toBe("Kamaryut, Yangon");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("returns null when the lookup fails", async () => {
    vi.stubGlobal("fetch", answer({}, false));
    expect(await reverseGeocodeLabel(1.5, 2.5)).toBeNull();
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    expect(await reverseGeocodeLabel(3.5, 4.5)).toBeNull();
  });
});
