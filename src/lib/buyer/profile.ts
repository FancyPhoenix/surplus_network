import { currentBuyer } from "./mock-data";

/**
 * Buyer data needed by /profile and the shared settings sidebar.
 *
 * `name` maps to `profiles.display_name` in the database. `email` will come
 * from the auth provider (the profiles table does not store it yet), and the
 * two impact numbers will be aggregated from completed orders once orders are
 * recorded. Keeping those concerns behind this type means the UI does not
 * change when the backend lands.
 */
export type BuyerProfile = {
  id: string;
  name: string;
  email: string;
  initials: string;
  mealsRescuedThisMonth: number;
  savedThisMonthKyats: number;
};

/**
 * Single read boundary for the signed-in buyer's profile.
 *
 * This implementation returns the example values from the Figma design. Once
 * the backend is ready, replace the body with a database query (or a fetch to
 * the auth service) and keep this return shape — no page/component changes are
 * needed. The HTTP entry point is `src/app/api/buyer/profile/route.ts`.
 */
export async function getBuyerProfile(): Promise<BuyerProfile> {
  return {
    id: "demo-buyer",
    name: currentBuyer.name,
    email: currentBuyer.email,
    initials: currentBuyer.initials,
    mealsRescuedThisMonth: currentBuyer.mealsRescuedThisMonth,
    savedThisMonthKyats: currentBuyer.savedThisMonthKyats,
  };
}
