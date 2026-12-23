import { redirect } from "next/navigation";
import { SELLER_HOME } from "@/lib/seller/onboarding";

/**
 * Kept so old links keep working: the home page shows the pending view itself
 * whenever the shop is still waiting for approval.
 */
export default function ShopOwnerHomePendingApprovalPage() {
  redirect(SELLER_HOME);
}
