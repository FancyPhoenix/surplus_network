import { RegisterShopFlow } from "./register-shop-form";

/**
 * Seller onboarding at /seller/register-shop: a welcome screen, then the
 * Figma "Seller · Register shop" fields in three short steps.
 */
export function RegisterShop({ inviteCount = 0 }: { inviteCount?: number }) {
  return <RegisterShopFlow inviteCount={inviteCount} />;
}
