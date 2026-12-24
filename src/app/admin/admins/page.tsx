import type { Metadata } from "next";
import { AdminsManager } from "@/components/admin/admins-manager";
import { AdminsOnly } from "@/components/admin/admins-only";
import { listAdmins } from "@/lib/admin/admins";
import { getAdminForPage } from "@/lib/auth/admin";

export const metadata: Metadata = { title: "Admins | Surplus Admin" };
export const dynamic = "force-dynamic";

export default async function AdminsPage() {
  const admin = await getAdminForPage();
  if (!admin) return <AdminsOnly />;

  const admins = await listAdmins();
  return <AdminsManager initialAdmins={admins.map((a) => ({ ...a, isYou: a.id === admin.userId }))} />;
}
