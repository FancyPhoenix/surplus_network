import type { Metadata } from "next";
import { ReportsReview } from "@/components/admin/reports-review";

export const metadata: Metadata = { title: "Reports | Surplus Admin" };

export default function ReportsPage() {
  return <ReportsReview />;
}
