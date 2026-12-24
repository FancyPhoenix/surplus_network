import type { Metadata } from "next";
import { AdminsOnly } from "@/components/admin/admins-only";
import { ReportsReview } from "@/components/admin/reports-review";
import { getAdminForPage } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reports | Surplus Admin" };

export default async function ReportsPage() {
  if (!(await getAdminForPage())) return <AdminsOnly />;
  return <ReportsReview />;
}
