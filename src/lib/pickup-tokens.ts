/** Six-digit numeric pickup codes and the pure rules for matching them. */

import { randomInt } from "node:crypto";

export const PICKUP_TOKEN_LENGTH = 6;
const SIX_DIGITS = /^[0-9]{6}$/;

/** True for exactly six ASCII digits, e.g. "042319". */
export function isSixDigitToken(value: unknown): value is string {
  return typeof value === "string" && SIX_DIGITS.test(value);
}

/** Trims user input and returns a valid 6-digit code, or null otherwise. */
export function normalizeToken(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const token = value.trim();
  return isSixDigitToken(token) ? token : null;
}

/** Generates two different 6-digit numeric codes, one for each side. */
export function generatePickupTokens(): { buyerToken: string; shopToken: string } {
  const next = () => randomInt(0, 1_000_000).toString().padStart(PICKUP_TOKEN_LENGTH, "0");
  const buyerToken = next();
  let shopToken = next();
  while (shopToken === buyerToken) shopToken = next();
  return { buyerToken, shopToken };
}

/**
 * A pickup is verified only when the shop has matched the buyer's code and the
 * buyer has matched the shop's code. Those two privileges stay separate:
 * `shopConfirmed` lets the shop mark the post sold out, `buyerConfirmed` lets
 * the buyer review or report after the shop has confirmed too.
 */
export function isPickupVerified(pickup: {
  shopConfirmedAt: Date | string | null;
  buyerConfirmedAt: Date | string | null;
  verifiedAt: Date | string | null;
}): boolean {
  return Boolean(pickup.shopConfirmedAt && pickup.buyerConfirmedAt && pickup.verifiedAt);
}
