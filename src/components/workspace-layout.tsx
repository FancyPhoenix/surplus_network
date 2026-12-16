import Link from "next/link";
import type { ReactNode } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { BuyerHeader } from "@/components/buyer/buyer-header";
import { SellerHeader } from "@/components/seller/seller-header";
import type { AccountType } from "@/lib/demo-account";

const headers = {
  buyer: BuyerHeader,
  seller: SellerHeader,
  admin: AdminHeader,
};

export function WorkspaceLayout({
  accountType,
  children,
}: {
  accountType: AccountType;
  children: ReactNode;
}) {
  const Header = headers[accountType];

  return (
    <>
      <Header />
      <main className="page-container py-8">{children}</main>
      <footer className="page-container mt-auto pb-[calc(var(--spacing)*24+env(safe-area-inset-bottom))] lg:pb-6">
        <Link
          href="/login"
          className="inline-block rounded-badge text-body-sm font-bold text-ink-600 underline underline-offset-4 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          Switch demo account
        </Link>
      </footer>
    </>
  );
}
