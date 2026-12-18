/**
 * Backwards-compatible exports for the shop profile component.
 * The demo data now lives with the rest of the buyer shop data access layer.
 */

import { shopRepository } from "@/lib/buyer/shops";

export type { ShopProfileData as DemoShopProfile } from "@/lib/buyer/shops";
export { demoShopIds } from "@/lib/buyer/shops";

export async function getDemoShopProfile(shopId: string) {
  return shopRepository.getProfile(shopId);
}
