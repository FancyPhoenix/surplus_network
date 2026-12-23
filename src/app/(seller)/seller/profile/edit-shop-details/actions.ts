"use server";

import {
  isShopPhoto,
  isShopType,
  saveShopDetails,
  type EditShopDetailsState,
} from "@/lib/seller/edit-shop-details";
import { getCurrentShopId, getCurrentShopIdForRole } from "@/lib/seller/context";

const PHONE_PATTERN = /^[0-9+\s-]{6,20}$/;

function fieldError(
  field: NonNullable<EditShopDetailsState["field"]>,
  message: string,
): EditShopDetailsState {
  return { status: "error", field, message };
}

/** Validates edits and hands them to the swappable shop-details boundary. */
export async function submitShopDetails(
  _previous: EditShopDetailsState,
  formData: FormData,
): Promise<EditShopDetailsState> {
  const shopName = String(formData.get("shopName") ?? "").trim();
  const shopType = formData.get("shopType");
  const address = String(formData.get("address") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const photo = formData.get("shopPhoto");
  // An empty file input still submits a zero-byte File, so treat it as "no change".
  const photoFile = photo && typeof photo !== "string" && photo.size > 0 ? photo : null;

  if (!shopName) return fieldError("shopName", "Enter your shop name.");
  if (!isShopType(shopType)) return fieldError("shopType", "Choose a shop type.");
  if (!address) return fieldError("address", "Enter your shop address.");
  if (photoFile && !isShopPhoto(photoFile)) {
    return fieldError("shopPhoto", "Use a JPEG/JPG, PNG or WebP photo under 4 MB.");
  }
  if (!phone || !PHONE_PATTERN.test(phone)) {
    return fieldError("phone", "Enter a valid contact phone number.");
  }

  if (!(await getCurrentShopId())) {
    return { status: "error", message: "No shop found. Register a shop first." };
  }
  // Editing shop details needs the manager role or higher, as in PATCH /api/seller/shop.
  const shopId = await getCurrentShopIdForRole("manager");
  if (!shopId) return { status: "error", message: "You need to be the shop owner or a manager to do this." };

  const result = await saveShopDetails({
    shopId,
    shopName,
    shopType,
    address,
    phone,
    ...(photoFile ? { photoName: photoFile.name } : {}),
  });

  if (!result.ok) return { status: "error", message: result.message };
  return { status: "submitted" };
}
