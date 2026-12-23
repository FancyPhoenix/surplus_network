import { ExternalLink, Eye, FileText, MapPin, Pencil, Store, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogOutButton } from "@/components/buyer/profile/log-out-button";
import { SellerNavigation } from "./shop-owner-navigation";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

type Active = "overview" | "edit" | "location" | "team" | "terms";

const menu = (shopPreviewHref: string) => [
  { key: "overview" as const, label: "Shop overview", icon: Store, href: "/seller/profile" },
  { key: "edit" as const, label: "Edit shop details", icon: Pencil, href: "/seller/profile/edit-shop-details" },
  { key: "location" as const, label: "Shop location", icon: MapPin, href: "/seller/profile/shop-location" },
  { key: "team" as const, label: "Team", icon: Users, href: "/seller/profile/team" },
  { key: "preview" as const, label: "Preview as buyer", icon: Eye, href: shopPreviewHref, external: true },
  { key: "terms" as const, label: "Terms & privacy", icon: FileText, href: "/seller/profile/terms-privacy" },
];

/** Desktop seller settings shell (sidebar + panel) used by seller profile subpages. */
export function SellerProfileDesktopShell({
  shopName,
  approvalLabel,
  shopPreviewHref,
  active,
  title,
  subtitle,
  children,
}: {
  shopName: string;
  approvalLabel: string;
  shopPreviewHref: string;
  active: Active;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="hidden min-h-screen bg-ink-100 lg:flex lg:flex-col">
      <header className="border-b border-ink-200 bg-white">
        <div className="flex items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-700">
              <Image src="/icons/shop-owner-home/store-desktop.svg" alt="" width={20} height={20} />
            </span>
            <span className="text-h3 font-extrabold text-ink-900">{shopName}</span>
            <span className="flex items-center gap-1.5 rounded-full bg-brand-100 py-1 pr-2.5 pl-2">
              <Image src="/icons/shop-owner-home/check-desktop.svg" alt="" width={13} height={13} />
              <span className="text-body-sm font-bold text-brand-700">{approvalLabel}</span>
            </span>
          </div>
          <SellerNavigation />
        </div>
      </header>

      <div className="flex flex-1 gap-6 px-[120px] py-8">
        <aside className="flex w-70 shrink-0 flex-col gap-1 self-start rounded-[20px] border border-ink-200 bg-white px-3 pt-5 pb-4">
          <div className="flex items-center gap-3 px-2 pb-4">
            <span className="flex size-12 items-center justify-center rounded-[14px] bg-brand-700">
              <Image src="/icons/seller-profile/menu-store.svg" alt="" width={22} height={22} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-title font-extrabold text-ink-900">{shopName}</p>
              <div className="mt-1 flex items-center gap-1">
                <Image src="/icons/seller-profile/menu-check.svg" alt="" width={12} height={12} />
                <span className="text-micro font-bold text-brand-700">Approved shop</span>
              </div>
            </div>
          </div>
          <div className="mb-2 h-px bg-ink-200" />

          {menu(shopPreviewHref).map((item) => {
            const Icon = item.icon;
            const isActive = item.key === active;
            const className = `flex w-full items-center gap-3 rounded-xl px-3 py-2.75 text-left ${isActive ? "bg-brand-100" : "hover:bg-ink-100"} ${focusClasses}`;
            const inner = (
              <>
                <Icon aria-hidden="true" className={`size-4.5 ${isActive ? "text-brand-700" : "text-ink-600"}`} />
                <span className={`flex-1 text-body-sm ${isActive ? "font-extrabold text-brand-700" : "font-semibold text-ink-600"}`}>{item.label}</span>
                {item.external && <ExternalLink aria-hidden="true" className="size-3.5 text-ink-400" />}
              </>
            );
            return item.href ? (
              <Link key={item.label} href={item.href} aria-current={isActive ? "page" : undefined} className={className}>{inner}</Link>
            ) : (
              <div key={item.label} className={className}>{inner}</div>
            );
          })}

          <div className="mt-3 h-px bg-ink-200" />
          <LogOutButton
            className={`mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.75 text-left hover:bg-danger-100 ${focusClasses}`}
            iconClassName="size-4.5 text-danger-500"
          />
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-5 rounded-[20px] border border-ink-200 bg-white px-9 py-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-[1.5rem] leading-8 font-extrabold text-ink-900">{title}</h1>
            <p className="text-body-sm font-medium text-ink-600">{subtitle}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
