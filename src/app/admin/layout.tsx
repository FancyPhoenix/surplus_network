import Image from "next/image";
import { AdminAccountMenu } from "@/components/admin/admin-account-menu";
import { AdminNavigation } from "@/components/admin/admin-navigation";
import { AdminsOnly } from "@/components/admin/admins-only";
import { getAdminForPage } from "@/lib/auth/admin";

/**
 * Admin shell. Each admin page and API also checks access itself: Next.js
 * doesn't re-render this layout when moving between admin pages.
 */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await getAdminForPage();
  if (!admin) return <AdminsOnly />;

  return (
    <div id="admin-shell" className="min-h-screen bg-ink-100">
      <header
        data-admin-header
        className="sticky top-0 z-30 flex h-16 items-center justify-between bg-ink-900 px-4 text-white lg:px-8"
      >
        <div className="flex items-center gap-3">
          <Image src="/surplus-logo.svg" alt="" width={36} height={36} />
          <span className="text-[1.0625rem] font-extrabold tracking-tight">
            surplus network
          </span>
          <span className="rounded-full bg-warn-100 px-2.5 py-1 text-micro font-bold text-warn-700">
            Admin
          </span>
        </div>
        <AdminAccountMenu name={admin.name} email={admin.email} initials={admin.initials} />
      </header>

      <AdminNavigation mobile />

      <aside className="fixed bottom-0 left-0 top-16 z-20 hidden w-[220px] border-r border-ink-200 bg-white lg:block">
        <AdminNavigation />
      </aside>

      <main className="px-4 py-5 lg:ml-[220px] lg:min-h-[calc(100vh-4rem)] lg:px-6 lg:py-6 lg:pb-8">
        <div className="mx-auto w-full md:max-w-[640px] lg:mx-0 lg:max-w-none">
          {children}
        </div>
      </main>
    </div>
  );
}
