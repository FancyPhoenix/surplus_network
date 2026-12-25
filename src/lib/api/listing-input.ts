import { parsePickupTime } from "@/lib/pickup-time";
import {
  integerBetween,
  isSellingKind,
  nonNegativeNumber,
  optionalText,
  requiredText,
  stringArray,
  type JsonObject,
} from "./validation";

export type ListingPayload = {
  kind: "discount" | "free";
  name: string;
  price: number | null;
  originalPrice: number | null;
  quantity: number;
  pickupUntil: Date;
  allergens: string[];
  description: string | null;
  safeToEat: boolean;
};

type ParseResult =
  | { ok: true; value: ListingPayload }
  | { ok: false; error: string };

/** Validates the shared listing fields for the POST and PATCH routes. */
export function parseListingPayload(body: JsonObject): ParseResult {
  if (!isSellingKind(body.kind)) {
    return { ok: false, error: "Kind must be 'discount' or 'free'." };
  }

  const name = requiredText(body.name, 200);
  if (!name) return { ok: false, error: "Enter a food name." };

  const quantity = integerBetween(body.quantity, 0, 99);
  if (quantity === null) {
    return { ok: false, error: "Quantity must be a whole number between 0 and 99." };
  }

  const pickupUntil = parsePickupTime(body.pickupUntil);
  if (!pickupUntil) {
    return { ok: false, error: "Enter a valid pick-up time." };
  }

  const allergens = stringArray(body.allergens ?? []);
  if (allergens === null) {
    return { ok: false, error: "Allergens must be a list of short text values." };
  }

  const description = optionalText(body.description, 1000);
  if (description === null) {
    return { ok: false, error: "Description is too long." };
  }

  const isDiscount = body.kind === "discount";
  const price = isDiscount ? nonNegativeNumber(body.price) : null;
  if (isDiscount && price === null) {
    return { ok: false, error: "Discount listings need a non-negative price." };
  }

  const originalPrice =
    isDiscount && body.originalPrice !== undefined
      ? nonNegativeNumber(body.originalPrice)
      : null;
  if (originalPrice === null && isDiscount && body.originalPrice !== undefined) {
    return { ok: false, error: "Original price must be non-negative." };
  }

  if (typeof body.safeToEat !== "boolean") {
    return { ok: false, error: "Confirm whether the food is safe to eat." };
  }

  return {
    ok: true,
    value: {
      kind: body.kind,
      name,
      price: isDiscount ? price : null,
      originalPrice,
      quantity,
      pickupUntil,
      allergens,
      description: description ?? null,
      safeToEat: !isDiscount && body.safeToEat,
    },
  };
}
