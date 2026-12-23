"use server";

import {
  isShopPhoto,
  isShopType,
  registerShop,
  type RegisterShopState,
} from "@/lib/seller/shop";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/seller/context";
import { SELLER_HOME } from "@/lib/seller/onboarding";

const PHONE_PATTERN = /^[0-9+\s-]{6,20}$/;

function fieldError(
  field: NonNullable<RegisterShopState["field"]>,
  message: string,
): RegisterShopState {
  return { status: "error", field, message };
}

/** Validates the form and hands it to the swappable shop-registration boundary. */
export async function submitShopRegistration(
  _previous: RegisterShopState,
  formData: FormData,
): Promise<RegisterShopState> {
  const shopName = String(formData.get("shopName") ?? "").trim();
  const shopType = formData.get("shopType");
  const address = String(formData.get("address") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const photo = formData.get("shopPhoto");
  const photoFile = photo && typeof photo !== "string" ? photo : null;

  if (!shopName) return fieldError("shopName", "Enter your shop name.");
  if (!isShopType(shopType)) return fieldError("shopType", "Choose a shop type.");
  if (!address) return fieldError("address", "Enter your shop address.");
  if (!photoFile) {
    return fieldError("shopPhoto", "Add a shop photo.");
  }
  if (!isShopPhoto(photoFile)) {
    return fieldError(
      "shopPhoto",
      "Use a JPEG/JPG, PNG or WebP photo under 4 MB.",
    );
  }
  if (!phone || !PHONE_PATTERN.test(phone)) {
    return fieldError("phone", "Enter a valid contact phone number.");
  }

  const latitudeRaw = String(formData.get("latitude") ?? "");
  const longitudeRaw = String(formData.get("longitude") ?? "");
  const latitude = Number(latitudeRaw);
  const longitude = Number(longitudeRaw);
  const hasLocation =
    latitudeRaw !== "" &&
    longitudeRaw !== "" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  const userId = await getCurrentUserId();
  if (!userId) {
    return { status: "error", message: "You must be signed in to register a shop." };
  }

  const result = await registerShop(
    {
      shopName,
      shopType,
      address,
      phone,
      photo: photoFile,
      ...(hasLocation ? { latitude, longitude } : {}),
    },
    userId,
  );

  if (!result.ok) return { status: "error", message: result.message };

  // Onboarding step 2: the dashboard shows "Your shop is being verified".
  redirect(SELLER_HOME);
}
