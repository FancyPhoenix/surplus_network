import {
  ChevronRight,
  CircleQuestionMark,
  FileText,
  Mail,
  MapPin,
  ShieldCheck,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LogOutButton } from "@/components/buyer/profile/log-out-button";
import { SettingsSidebar } from "@/components/buyer/profile/settings-sidebar";
import { formatKyat } from "@/lib/format";
import { getBuyerProfile, type BuyerProfile } from "@/lib/buyer/profile";
import { getAdminAccess } from "@/lib/auth/admin";
import { getDb } from "@/db";
import { savedShops } from "@/db/schema";
import { count, eq } from "drizzle-orm";

export const metadata: Metadata = { title: "Profile | Surplus Network" };

// Per-user page (reads the session), so never prerender it at build time.
export const dynamic = "force-dynamic";

type SettingsRow = {
  label: string;
  icon: LucideIcon;
  /** Short status shown before the chevron. */
  value?: string;
  /** Null until that settings screen is built. */
  href: string | null;
};

function settingsRowsFor(buyer: BuyerProfile): SettingsRow[] {
  return [
    { label: "Display name", icon: UserRound, value: buyer.name || "Not set", href: "/profile/name" },
    { label: "Location", icon: MapPin, value: buyer.hasLocation ? buyer.locationLabel || "Saved" : "Not set", href: "/profile/location" },
    { label: "How it works", icon: CircleQuestionMark, href: "/profile/how-it-works" },
    { label: "Terms & privacy", icon: FileText, href: "/terms" },
  ];
}

function statsFor(buyer: BuyerProfile) {
  return [
    {
      value: String(buyer.mealsRescuedThisMonth),
      label: "Meals rescued",
      accent: true,
    },
    {
      value: formatKyat(buyer.savedThisMonthKyats),
      label: "Saved this month",
      accent: false,
    },
  ];
}

/** Only for admins: the way into the admin panel. */
function AdminPanelLink() {
  return (
    <Link
      href="/admin"
      className="flex items-center gap-3 rounded-card border border-ink-200 bg-white p-4 hover:bg-ink-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink-900 text-white">
        <ShieldCheck aria-hidden="true" className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-extrabold text-ink-900">Admin panel</span>
        <span className="text-caption font-medium text-ink-600">
          Approve shops, handle reports and manage admins.
        </span>
      </span>
      <ChevronRight aria-hidden="true" className="size-4 text-ink-400" />
    </Link>
  );
}

function OwnShopCta() {
  return (
    <Link
      href="/seller/register-shop"
      className="flex items-center gap-3 rounded-card bg-brand-100 p-4 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600">
        <Store aria-hidden="true" className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-extrabold text-brand-700">Own a food shop?</span>
        <span className="text-caption font-medium text-ink-600">
          Register your shop to post extra food for buyers nearby.
        </span>
      </span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-brand-700" />
    </Link>
  );
}

function MobileProfile({
  buyer,
  stats,
  isAdmin,
}: {
  isAdmin: boolean;
  buyer: BuyerProfile;
  stats: { value: string; label: string; accent: boolean }[];
}) {

  return (
    <div className="flex flex-col gap-4.5 lg:hidden">
      {/* Green header with the buyer's impact, edge to edge under the shared header. */}
      <section
        aria-label="Your account"
        className="-mx-4 -mt-8 flex flex-col gap-4 rounded-b-[28px] bg-brand-600 px-4 pt-5 pb-5 text-white"
      >
        <div className="flex items-center gap-3.5">
          <span className="flex size-15 shrink-0 items-center justify-center rounded-full bg-white text-h3 text-brand-700">
            {buyer.initials}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="truncate text-h3">{buyer.name}</h1>
            <p className="truncate text-body-sm font-medium opacity-85">
              {buyer.email}
            </p>
          </div>
        </div>

        <dl className="flex items-center rounded-card bg-white px-2 py-3.5">
          {stats.map(({ value, label, accent }, index) => (
            <div key={label} className="contents">
              {index > 0 && (
                <span aria-hidden="true" className="h-9 w-px shrink-0 bg-ink-200" />
              )}
              <div className="flex min-w-0 flex-1 flex-col-reverse items-center gap-0.5">
                <dt className="text-micro font-semibold text-ink-600">{label}</dt>
                <dd
                  className={`text-[1.375rem] leading-7 font-extrabold ${
                    accent ? "text-brand-600" : "text-ink-900"
                  }`}
                >
                  {value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <div className="flex flex-col gap-3.5">
        <nav
          aria-label="Settings"
          className="overflow-hidden rounded-card border border-ink-200 bg-white"
        >
          <ul className="divide-y divide-ink-200">
            {settingsRowsFor(buyer).map(({ label, icon: Icon, value, href }) => {
              const content = (
                <>
                  <span className="flex size-8.5 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-600">
                    <Icon aria-hidden="true" className="size-4.25" />
                  </span>
                  <span className="min-w-0 flex-1 text-body font-semibold text-ink-900">
                    {label}
                  </span>
                  {value && (
                    <span className="max-w-32 truncate text-body-sm font-medium text-ink-400">{value}</span>
                  )}
                  <ChevronRight aria-hidden="true" className="size-4 text-ink-400" />
                </>
              );
              const rowClasses = "flex items-center gap-3 px-4 py-3.5";

              return (
                <li key={label}>
                  {href ? (
                    <Link
                      href={href}
                      className={`${rowClasses} hover:bg-ink-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700`}
                    >
                      {content}
                    </Link>
                  ) : (
                    <span className={rowClasses}>{content}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {isAdmin && <AdminPanelLink />}

        <OwnShopCta />

        <LogOutButton
          className="mt-1.5 flex items-center justify-center gap-1.5 self-center rounded-xl px-3 py-1 text-body font-bold text-danger-500 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          iconClassName="size-4"
        />
      </div>
    </div>
  );
}

function DesktopProfile({
  buyer,
  stats,
  isAdmin,
}: {
  isAdmin: boolean;
  buyer: BuyerProfile;
  stats: { value: string; label: string; accent: boolean }[];
}) {

  return (
    <div className="hidden lg:flex lg:items-stretch lg:gap-6">
      <SettingsSidebar active="account" />

      <div className="flex min-h-[calc(100vh-12rem)] min-w-0 flex-1 flex-col gap-4 rounded-[20px] border border-ink-200 bg-white px-9 pt-8 pb-9">
        <div className="flex flex-col gap-1 pb-2">
          <h1 className="text-h2 text-ink-900">Account</h1>
          <p className="text-body font-medium text-ink-600">
            Your impact and account details
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-4">
          {stats.map(({ value, label, accent }) => (
            <div
              key={label}
              className="flex flex-col-reverse gap-1 rounded-2xl bg-ink-100 p-5"
            >
              <dt className="text-body-sm font-semibold text-ink-600">{label}</dt>
              <dd
                className={`text-[1.75rem] leading-9 font-extrabold ${
                  accent ? "text-brand-600" : "text-ink-900"
                }`}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center gap-3 rounded-2xl bg-ink-100 p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-600">
            <UserRound aria-hidden="true" className="size-4.5" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-caption font-semibold text-ink-600">Display name</p>
            <p className="truncate text-body-lg font-bold text-ink-900">
              {buyer.name || "Not set"}
            </p>
          </div>
          <Link
            href="/profile/name"
            className="rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-body-sm font-bold text-ink-900 hover:bg-ink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            Edit
          </Link>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-ink-100 p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-600">
            <Mail aria-hidden="true" className="size-4.5" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-caption font-semibold text-ink-600">Email</p>
            <p className="truncate text-body-lg font-bold text-ink-900">
              {buyer.email}
            </p>
          </div>
        </div>

        {isAdmin && <AdminPanelLink />}

        <OwnShopCta />
      </div>
    </div>
  );
}

export default async function ProfilePage() {
  const buyer = await getBuyerProfile();
  const isAdmin = (await getAdminAccess()).status === "admin";

  let savedCount = 0;
  if (buyer.id) {
    const db = getDb();
    const result = await db
      .select({ count: count() })
      .from(savedShops)
      .where(eq(savedShops.buyerId, buyer.id));
    savedCount = Number(result[0]?.count ?? 0);
  }

  const stats = [
    ...statsFor(buyer),
    {
      value: String(savedCount),
      label: "Saved shops",
      accent: false,
    },
  ];

  return (
    <>
      <MobileProfile buyer={buyer} stats={stats} isAdmin={isAdmin} />
      <DesktopProfile buyer={buyer} stats={stats} isAdmin={isAdmin} />
    </>
  );
}
