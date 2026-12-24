const NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse";

type NominatimAddress = {
  suburb?: string;
  neighbourhood?: string;
  quarter?: string;
  city_district?: string;
  municipality?: string;
  town?: string;
  village?: string;
  city?: string;
  state?: string;
  state_district?: string;
  province?: string;
  county?: string;
  country?: string;
};

type NominatimResponse = {
  address?: NominatimAddress;
  display_name?: string;
};

function pickArea(a: NominatimAddress): string | null {
  return (
    a.suburb ||
    a.neighbourhood ||
    a.quarter ||
    a.city_district ||
    a.municipality ||
    a.town ||
    a.village ||
    a.county ||
    null
  );
}

/** Province/state/region names read better without their type, e.g. "Chiang Rai Province" → "Chiang Rai". */
function shorten(name: string | undefined): string | null {
  if (!name) return null;
  return name.replace(/\s+(Province|Region|State|City|Prefecture)$/i, "").trim() || name;
}

function pickCity(a: NominatimAddress): string | null {
  return shorten(a.city) || shorten(a.province) || shorten(a.state) || shorten(a.state_district) || null;
}

function fromDisplayName(displayName?: string): string | null {
  if (!displayName) return null;
  const parts = displayName
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  // Prefer a short "area, city/country" style label.
  const first = parts[0];
  const second = parts.find((p, i) => i > 0 && p !== first && !/^\d+$/.test(p));
  return second ? `${first}, ${second}` : first;
}

// Recent answers, so repeat lookups don't hit OpenStreetMap again (fair use: 1 request/second).
const cache = new Map<string, string | null>();
const CACHE_LIMIT = 500;

/**
 * Best-effort area name for coordinates, e.g. "Sanchaung, Yangon" or
 * "Tha Sut, Chiang Rai". Coordinates are rounded to 4 decimals (about 10 m)
 * before they leave the server: plenty for an area name, and less precise than
 * the device's own fix. Returns null if no name is found.
 */
export async function reverseGeocodeLabel(
  rawLatitude: number,
  rawLongitude: number,
): Promise<string | null> {
  const latitude = Math.round(rawLatitude * 1e4) / 1e4;
  const longitude = Math.round(rawLongitude * 1e4) / 1e4;
  const key = `${latitude},${longitude}`;
  if (cache.has(key)) return cache.get(key) ?? null;

  const label = await lookUp(latitude, longitude);
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value!);
  cache.set(key, label);
  return label;
}

async function lookUp(latitude: number, longitude: number): Promise<string | null> {
  try {
    const url = new URL(NOMINATIM_URL);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("lat", String(latitude));
    url.searchParams.set("lon", String(longitude));
    url.searchParams.set("zoom", "14");
    url.searchParams.set("addressdetails", "1");

    const res = await fetch(url, {
      headers: {
        "Accept-Language": "en",
        "User-Agent": "surplus-network/1.0 (contact: local-dev)",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return null;

    const data = (await res.json()) as NominatimResponse;
    const a = data.address;
    if (!a) return fromDisplayName(data.display_name);

    const area = pickArea(a);
    const city = pickCity(a);
    if (area && city && area.toLowerCase() !== city.toLowerCase()) {
      return `${area}, ${city}`;
    }
    return area || city || fromDisplayName(data.display_name);
  } catch {
    return null;
  }
}
