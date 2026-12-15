const kyatFormatter = new Intl.NumberFormat("en-US");

/** 1500 → "1,500 Ks" */
export function formatKyat(amount: number) {
  return `${kyatFormatter.format(amount)} Ks`;
}

/** 350 → "350 m", 1200 → "1.2 km" */
export function formatDistance(meters: number) {
  if (meters < 1000) return `${meters} m`;
  return `${Number((meters / 1000).toFixed(1))} km`;
}

/** 1500 of 3500 → 57 */
export function discountPercent(price: number, originalPrice: number) {
  return Math.round((1 - price / originalPrice) * 100);
}
