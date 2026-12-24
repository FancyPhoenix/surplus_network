import type { Metadata } from "next";
import { AdminsOnly } from "@/components/admin/admins-only";
import { ShopApprovals } from "@/components/admin/shop-approvals";
import { getAdminForPage } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop approvals | Surplus Admin" };

export default async function AdminDashboard() {
  if (!(await getAdminForPage())) return <AdminsOnly />;
  return <ShopApprovals />;
}
