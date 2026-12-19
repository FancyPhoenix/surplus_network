"use server";

import {
  isAllergen,
  isFoodPhoto,
  postFreeFood,
  type FreeFoodState,
} from "@/lib/seller/post-food-free";

function fieldError(
  field: NonNullable<FreeFoodState["field"]>,
  message: string,
): FreeFoodState {
  return { status: "error", field, message };
}

/** Validates the form and hands it to the swappable free-food boundary. */
export async function submitFreeFood(
  _previous: FreeFoodState,
  formData: FormData,
): Promise<FreeFoodState> {
  const name = String(formData.get("name") ?? "").trim();
  const photo = formData.get("photo");
  // An empty file input still submits a zero-byte File, so treat it as missing.
  const photoFile = photo && typeof photo !== "string" && photo.size > 0 ? photo : null;

  if (!photoFile) return fieldError("photo", "Add a photo of the food.");
  if (!isFoodPhoto(photoFile)) {
    return fieldError("photo", "Use a JPEG/JPG, PNG or WebP photo under 4 MB.");
  }
  if (!name) return fieldError("name", "Enter the food name.");

  if (formData.get("safeToEat") !== "yes") {
    return fieldError("safeToEat", "Confirm the food is safe to eat.");
  }

  const quantity = Number(formData.get("quantity"));
  if (!Number.isInteger(quantity) || quantity < 1) {
    return fieldError("quantity", "Enter how many are available.");
  }

  const pickupTime = String(formData.get("pickupTime") ?? "").trim();
  if (!pickupTime) return fieldError("pickupTime", "Choose when buyers must pick up.");

  const allergens = formData.getAll("allergens").filter(isAllergen);
  if (allergens.length === 0) {
    return fieldError("allergens", "Choose allergens or select “None known”.");
  }

  const otherAllergens = String(formData.get("otherAllergens") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  const result = await postFreeFood({
    name,
    photoName: photoFile.name,
    quantity,
    pickupTime,
    allergens,
    safeToEat: true,
    ...(otherAllergens ? { otherAllergens } : {}),
    ...(description ? { description } : {}),
  });

  if (!result.ok) return { status: "error", message: result.message };
  return { status: "submitted", listingId: result.listingId };
}
