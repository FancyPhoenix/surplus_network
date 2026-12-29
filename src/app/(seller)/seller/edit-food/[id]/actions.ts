"use server";

import { redirect } from "next/navigation";
import {
  deleteFoodListing,
  combineAllergens,
  isAllergen,
  isFoodPhoto,
  OTHER_ALLERGENS_MAX,
  parseKs,
  postFoodDemo,
  saveFoodEdit,
  type EditFoodState,
} from "@/lib/seller/edit-food";
import { readExpirationDate, readPickupTime } from "@/lib/time";

function fieldError(
  field: NonNullable<EditFoodState["field"]>,
  message: string,
): EditFoodState {
  return { status: "error", field, message };
}

/** Validates edits and hands them to the swappable edit boundary. */
export async function submitFoodEdit(
  _previous: EditFoodState,
  formData: FormData,
): Promise<EditFoodState> {
  const id = String(formData.get("listingId") ?? "");
  const kind = formData.get("kind") === "free" ? "free" : "discount";
  const name = String(formData.get("name") ?? "").trim();
  const photo = formData.get("photo");
  // An unchanged photo submits a zero-byte File; treat that as "no change".
  const photoFile = photo && typeof photo !== "string" && photo.size > 0 ? photo : null;

  if (photoFile && !isFoodPhoto(photoFile)) {
    return fieldError("photo", "Use a JPEG/JPG, PNG or WebP photo under 4 MB.");
  }
  if (!name) return fieldError("name", "Enter the food name.");

  const expiration = readExpirationDate(formData.get("expirationDate"));
  if (!expiration.ok) return fieldError("expirationDate", expiration.message);

  const normalPrice = parseKs(String(formData.get("normalPrice") ?? ""));
  const yourPrice = parseKs(String(formData.get("yourPrice") ?? ""));
  if (kind === "discount") {
    if (normalPrice <= 0) return fieldError("normalPrice", "Enter the normal price.");
    if (yourPrice <= 0) return fieldError("yourPrice", "Enter your price.");
    if (yourPrice >= normalPrice) {
      return fieldError("yourPrice", "Your price must be lower than the normal price.");
    }
  } else if (formData.get("safeToEat") !== "yes") {
    return fieldError("safeToEat", "Confirm the food is safe to eat.");
  }

  const quantity = Number(formData.get("quantity"));
  if (!Number.isInteger(quantity) || quantity < 1) {
    return fieldError("quantity", "Enter how many are available.");
  }

  const pickup = readPickupTime(formData.get("pickupTime"));
  if (!pickup.ok) return fieldError("pickupTime", pickup.message);

  const otherAllergens = String(formData.get("otherAllergens") ?? "").trim();
  if (otherAllergens.length > OTHER_ALLERGENS_MAX) {
    return fieldError("allergens", `Keep other allergens under ${OTHER_ALLERGENS_MAX} characters.`);
  }
  const allergens = combineAllergens(formData.getAll("allergens").filter(isAllergen), otherAllergens);
  if (allergens.length === 0) {
    return fieldError("allergens", "Choose allergens or select “None known”.");
  }

  const description = String(formData.get("description") ?? "").trim();

  const result = await saveFoodEdit({
    id,
    kind,
    name,
    expirationDate: expiration.date,
    ...(photoFile ? { photo: photoFile } : {}),
    ...(kind === "discount" ? { normalPrice, yourPrice } : { safeToEat: true }),
    quantity,
    quantityLabel: postFoodDemo[kind].quantityLabel,
    pickupUntil: pickup.date,
    allergens,
    ...(description ? { description } : {}),
  });

  if (!result.ok) return { status: "error", message: result.message };
  return { status: "saved", listingId: id, kind };
}

/** Deletes the listing and returns to the seller home. */
export async function deleteFoodListingAction(formData: FormData): Promise<void> {
  const id = String(formData.get("listingId") ?? "");
  const result = await deleteFoodListing(id);
  if (!result.ok) {
    redirect(`/seller/edit-food/${encodeURIComponent(id)}?error=delete-failed`);
  }
  redirect("/seller/shop-owner-home");
}
