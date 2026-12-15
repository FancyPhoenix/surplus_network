import type { Metadata } from "next";
import { ShopApprovals } from "@/components/admin/shop-approvals";

export const metadata: Metadata = { title: "Shop approvals | Surplus Admin" };

export default function AdminDashboard() {
  return (
    <ShopApprovals />
  );
}
