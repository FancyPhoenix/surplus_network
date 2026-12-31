import {
  integerBetween,
  isSellingKind,
  nonNegativeNumber,
  optionalText,
  requiredText,
  stringArray,
  type JsonObject,
} from "./validation";
import { readExpirationDate, readPickupTime } from "@/lib/time";

export type ListingPayload = {
  kind: "discount" | "free";
  name: string;
  expirationDate: string | null;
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

  const expiration = readExpirationDate(body.expirationDate);
  if (!expiration.ok) return { ok: false, error: expiration.message };

  const quantity = integerBetween(body.quantity, 0, 99);
  if (quantity === null) {
    return { ok: false, error: "Quantity must be a whole number between 0 and 99." };
  }

  const pickup = readPickupTime(body.pickupUntil);
  if (!pickup.ok) return { ok: false, error: pickup.message };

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
      expirationDate: expiration.date,
      price: isDiscount ? price : null,
      originalPrice,
      quantity,
      pickupUntil: pickup.date,
      allergens,
      description: description ?? null,
      safeToEat: !isDiscount && body.safeToEat,
    },
  };
}
