import {
  ChevronRight,
  ExternalLink,
  Eye,
  FileText,
  Mail,
  MapPin,
  Pencil,
  Store,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LogOutButton } from "@/components/buyer/profile/log-out-button";
import { SellerNavigation } from "./shop-owner-navigation";
import type { SellerProfile } from "@/lib/seller/profile";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

type Row = {
  label: string;
  icon: typeof Pencil;
  href: string | null;
  value?: string;
  external?: boolean;
};

const shopRows = (shopPreviewHref: string): Row[] => [
  { label: "Edit shop details", icon: Pencil, href: "/seller/profile/edit-shop-details" },
  { label: "Shop location", icon: MapPin, href: "/seller/profile/shop-location" },
  { label: "Team", icon: Users, href: "/seller/profile/team" },
  { label: "See my shop as buyers do", icon: Eye, href: shopPreviewHref, external: true },
];

function MobileRow({ row }: { row: Row }) {
  const Icon = row.icon;
  const content = (
    <>
      <span className="flex size-8.5 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-600">
        <Icon aria-hidden="true" className="size-4.25" />
      </span>
      <span className="min-w-0 flex-1 text-body font-semibold text-ink-900">{row.label}</span>
      {row.value && <span className="text-body-sm font-medium text-ink-400">{row.value}</span>}
      <ChevronRight aria-hidden="true" className="size-4 text-ink-400" />
    </>
  );

  const rowClasses = "flex items-center gap-3 px-4 py-3.5";
  if (row.href) {
    return (
      <Link
        href={row.href}
        className={`${rowClasses} hover:bg-ink-100 ${focusClasses} focus-visible:-outline-offset-2`}
      >
        {content}
      </Link>
    );
  }
  return <div className={rowClasses}>{content}</div>;
}

/** Figma "Seller · Profile" (mobile). */
function MobileSellerProfile({ profile }: { profile: SellerProfile }) {
  return (
    <div className="min-h-screen bg-ink-100 pb-28 lg:hidden">
      <header className="rounded-b-[28px] bg-brand-700 px-4 pt-3.5 pb-5.5 text-white">
        <div className="flex items-center gap-3.5">
          <span className="flex size-15 shrink-0 items-center justify-center rounded-[18px] bg-white">
            <Image src="/icons/seller-profile/store.svg" alt="" width={26} height={26} />
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="truncate text-[1.375rem] leading-7 font-extrabold">{profile.shopName}</h1>
            <span className="flex w-fit items-center gap-1.25 rounded-full bg-white px-2 py-1.5 text-micro font-bold text-brand-700">
              <Image src="/icons/shop-owner-home/check-mobile.svg" alt="" width={14} height={14} />
              {profile.approvalLabel}
            </span>
          </div>
        </div>
        <p className="mt-4.5 flex items-center gap-1.5 text-caption font-semibold text-white">
          <Image src="/icons/seller-profile/leaf.svg" alt="" width={14} height={14} className="shrink-0" />
          <span>{profile.impactLine}</span>
        </p>
      </header>

      <main className="flex flex-col gap-4.5 px-4 pt-4.5">
        <section className="flex flex-col gap-2">
          <p className="text-micro font-bold tracking-[0.02em] text-ink-400">MY SHOP</p>
          <div className="overflow-hidden rounded-[18px] border border-ink-200 bg-white">
            <ul className="divide-y divide-ink-200">
              {shopRows(profile.shopPreviewHref).map((row) => (
                <li key={row.label}>
                  <MobileRow row={row} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <p className="text-micro font-bold tracking-[0.02em] text-ink-400">ACCOUNT</p>
          <div className="overflow-hidden rounded-[18px] border border-ink-200 bg-white">
            <ul className="divide-y divide-ink-200">
              <li>
                <div className="flex items-center gap-3 px-4 py-3.5">
                  <span className="flex size-8.5 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-600">
                    <Mail aria-hidden="true" className="size-4.25" />
                  </span>
                  <span className="min-w-0 flex-1 text-body font-semibold text-ink-900">Email</span>
                  <span className="truncate text-body-sm font-medium text-ink-400">{profile.email}</span>
                </div>
              </li>
              <li>
                <Link
                  href="/seller/profile/terms-privacy"
                  className={`flex items-center gap-3 px-4 py-3.5 hover:bg-ink-100 ${focusClasses} focus-visible:-outline-offset-2`}
                >
                  <span className="flex size-8.5 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-600">
                    <FileText aria-hidden="true" className="size-4.25" />
                  </span>
                  <span className="min-w-0 flex-1 text-body font-semibold text-ink-900">Terms & privacy</span>
                  <ChevronRight aria-hidden="true" className="size-4 text-ink-400" />
                </Link>
              </li>
            </ul>
          </div>
        </section>

        <LogOutButton
          className={`mt-1.5 flex items-center justify-center gap-1.5 self-center rounded-xl px-3 py-1 text-body font-bold text-danger-500 hover:bg-danger-100 ${focusClasses}`}
          iconClassName="size-4"
        />
      </main>

      <SellerNavigation />
    </div>
  );
}

const desktopMenu = (shopPreviewHref: string) => [
  { label: "Shop overview", icon: Store, active: true, href: "/seller/profile" as const },
  { label: "Edit shop details", icon: Pencil, active: false, href: "/seller/profile/edit-shop-details" as const },
  { label: "Shop location", icon: MapPin, active: false, href: "/seller/profile/shop-location" as const },
  { label: "Team", icon: Users, active: false, href: "/seller/profile/team" as const },
  { label: "Preview as buyer", icon: Eye, active: false, href: shopPreviewHref, external: true },
  { label: "Terms & privacy", icon: FileText, active: false, href: "/seller/profile/terms-privacy" as const },
];

/** Figma "Seller · Profile — Desktop". */
function DesktopSellerProfile({ profile }: { profile: SellerProfile }) {
  const stats = [
    { label: "Meals rescued", value: profile.mealsRescued, accent: true },
    { label: "Live posts", value: profile.livePosts, accent: false },
    { label: "Items left", value: profile.itemsLeft, accent: false },
  ];

  return (
    <div className="hidden min-h-screen bg-ink-100 lg:flex lg:flex-col">
      <header className="border-b border-ink-200 bg-white">
        <div className="flex items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-700">
              <Image src="/icons/shop-owner-home/store-desktop.svg" alt="" width={20} height={20} />
            </span>
            <span className="text-h3 font-extrabold text-ink-900">{profile.shopName}</span>
            <span className="flex items-center gap-1.5 rounded-full bg-brand-100 py-1 pr-2.5 pl-2">
              <Image src="/icons/shop-owner-home/check-desktop.svg" alt="" width={13} height={13} />
              <span className="text-body-sm font-bold text-brand-700">{profile.approvalLabel.replace(" shop", "")}</span>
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
              <p className="truncate text-title font-extrabold text-ink-900">{profile.shopName}</p>
              <div className="mt-1 flex items-center gap-1">
                <Image src="/icons/seller-profile/menu-check.svg" alt="" width={12} height={12} />
                <span className="text-micro font-bold text-brand-700">{profile.approvalLabel}</span>
              </div>
            </div>
          </div>
          <div className="mb-2 h-px bg-ink-200" />

          {desktopMenu(profile.shopPreviewHref).map((item) => {
            const Icon = item.icon;
            const className = `flex w-full items-center gap-3 rounded-xl px-3 py-2.75 text-left ${item.active ? "bg-brand-100" : "hover:bg-ink-100"} ${focusClasses}`;
            const inner = (
              <>
                <Icon aria-hidden="true" className={`size-4.5 ${item.active ? "text-brand-700" : "text-ink-600"}`} />
                <span className={`flex-1 text-body-sm ${item.active ? "font-extrabold text-brand-700" : "font-semibold text-ink-600"}`}>{item.label}</span>
                {item.external && <ExternalLink aria-hidden="true" className="size-3.5 text-ink-400" />}
              </>
            );
            return item.href ? (
              <Link key={item.label} href={item.href} aria-current={item.active ? "page" : undefined} className={className}>{inner}</Link>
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
            <h1 className="text-[1.5rem] leading-8 font-extrabold text-ink-900">Shop overview</h1>
            <p className="text-body-sm font-medium text-ink-600">Your shop’s status and impact</p>
          </div>

          <section className="flex items-center gap-3 rounded-2xl bg-brand-100 p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-700">
              <Image src="/icons/seller-profile/check-panel.svg" alt="" width={22} height={22} />
            </span>
            <div>
              <p className="text-title font-extrabold text-brand-700">{profile.approvalLabel}</p>
              <p className="text-body-sm font-medium text-brand-700">{profile.approvedOnLabel}</p>
            </div>
          </section>

          <section className="grid grid-cols-3 gap-4" aria-label="Shop impact">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1 rounded-2xl bg-ink-100 p-5">
                <p className={`text-[1.75rem] leading-9 font-extrabold ${stat.accent ? "text-brand-600" : "text-ink-900"}`}>{stat.value}</p>
                <p className="text-body-sm font-semibold text-ink-600">{stat.label}</p>
              </div>
            ))}
          </section>

          <section className="flex items-center gap-3 rounded-2xl bg-ink-100 p-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-600">
              <Mail aria-hidden="true" className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-caption font-semibold text-ink-600">Account email</p>
              <p className="truncate text-body-lg font-bold text-ink-900">{profile.email}</p>
            </div>
          </section>

          <div>
            <Link
              href={profile.shopPreviewHref}
              className={`inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-3 text-body-sm font-bold text-ink-900 hover:bg-ink-100 ${focusClasses}`}
            >
              <Eye aria-hidden="true" className="size-4.5 text-ink-600" />
              See my shop as buyers do
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

export function SellerProfileScreen({ profile }: { profile: SellerProfile }) {
  return (
    <>
      <MobileSellerProfile profile={profile} />
      <DesktopSellerProfile profile={profile} />
    </>
  );
}
