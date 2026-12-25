import {
  CircleQuestionMark,
  FileText,
  MapPin,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { LogOutButton } from "./log-out-button";
import { getBuyerProfile } from "@/lib/buyer/profile";

type MenuItem = {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Null until that settings screen is built. */
  href: string | null;
};

const menu: MenuItem[] = [
  { key: "account", label: "Account", icon: UserRound, href: "/profile" },
  { key: "location", label: "Location", icon: MapPin, href: "/profile/location" },
  {
    key: "how-it-works",
    label: "How it works",
    icon: CircleQuestionMark,
    href: "/profile/how-it-works",
  },
  { key: "terms", label: "Terms & privacy", icon: FileText, href: "/terms#buyers" },
];

const itemClasses =
  "flex items-center gap-3 rounded-xl px-3 py-2.75 text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Desktop settings menu (Figma "Settings sidebar"). */
export async function SettingsSidebar({ active }: { active: MenuItem["key"] }) {
  const buyer = await getBuyerProfile();

  return (
    <aside className="flex w-70 shrink-0 flex-col gap-1 rounded-[20px] border border-ink-200 bg-white px-3 pt-5 pb-4">
      <div className="flex items-center gap-3 px-2 pb-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-button text-white">
          {buyer.initials}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-body-lg font-extrabold text-ink-900">
            {buyer.name}
          </p>
          <p className="truncate text-caption font-medium text-ink-600">
            {buyer.email}
          </p>
        </div>
      </div>
      <hr className="mb-2 border-ink-200" />

      <nav aria-label="Settings">
        <ul className="flex flex-col gap-1">
          {menu.map(({ key, label, icon: Icon, href }) => {
            const isActive = key === active;
            const content = (
              <>
                <Icon
                  aria-hidden="true"
                  className={`size-4.5 ${isActive ? "text-brand-600" : "text-ink-600"}`}
                />
                {label}
              </>
            );

            return (
              <li key={key}>
                {href ? (
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`${itemClasses} ${
                      isActive
                        ? "bg-brand-100 font-extrabold text-brand-700"
                        : "font-semibold text-ink-900 hover:bg-ink-100"
                    }`}
                  >
                    {content}
                  </Link>
                ) : (
                  <span className={`${itemClasses} font-semibold text-ink-900`}>
                    {content}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <LogOutButton
        className={`${itemClasses} mt-auto font-bold text-danger-600 hover:bg-danger-100`}
        iconClassName="size-4.5 text-danger-500"
      />
    </aside>
  );
}
