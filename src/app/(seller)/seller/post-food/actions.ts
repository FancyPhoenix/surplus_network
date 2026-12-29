"use server";

import {
  combineAllergens,
  isAllergen,
  isFoodPhoto,
  OTHER_ALLERGENS_MAX,
  parseKs,
  postFood,
  postFoodDemo,
  type PostFoodState,
} from "@/lib/seller/post-food";
import { readExpirationDate, readPickupTime } from "@/lib/time";
import { getCurrentShopId, getCurrentShopIdForRole } from "@/lib/seller/context";

function fieldError(
  field: NonNullable<PostFoodState["field"]>,
  message: string,
): PostFoodState {
  return { status: "error", field, message };
}

/** Validates either mode and hands it to the swappable post-food boundary. */
export async function submitPostFood(
  _previous: PostFoodState,
  formData: FormData,
): Promise<PostFoodState> {
  const kind = formData.get("kind") === "free" ? "free" : "discount";
  const name = String(formData.get("name") ?? "").trim();
  const photo = formData.get("photo");
  // An empty file input still submits a zero-byte File, so treat it as missing.
  const photoFile = photo && typeof photo !== "string" && photo.size > 0 ? photo : null;

  if (!photoFile) return fieldError("photo", "Add a photo of the food.");
  if (!isFoodPhoto(photoFile)) {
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

  if (!(await getCurrentShopId())) {
    return { status: "error", message: "No shop found. Register a shop first." };
  }
  // Posting food needs the manager role or higher in this shop, as in POST /api/seller/listings.
  const shopId = await getCurrentShopIdForRole("manager");
  if (!shopId) return { status: "error", message: "You need to be the shop owner or a manager to do this." };

  const result = await postFood({
    shopId,
    kind,
    name,
    expirationDate: expiration.date,
    photo: photoFile,
    quantity,
    quantityLabel: postFoodDemo[kind].quantityLabel,
    pickupUntil: pickup.date,
    allergens,
    ...(kind === "discount" ? { normalPrice, yourPrice } : { safeToEat: true }),
    ...(description ? { description } : {}),
  });

  if (!result.ok) return { status: "error", message: result.message };
  return { status: "submitted", listingId: result.listingId, kind };
}
