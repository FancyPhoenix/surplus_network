"use client";

import { House, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/seller/shop-owner-home", label: "Home", icon: House },
  { href: "/seller/profile", label: "Profile", icon: UserRound },
] as const;

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Mobile bottom tabs and desktop top navigation for seller screens. */
export function SellerNavigation() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/seller/shop-owner-home" || href === "/seller/profile"
      ? pathname.startsWith(href)
      : pathname === href;

  return (
    <>
      <nav
        aria-label="Seller navigation"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-ink-200 bg-white px-10 pt-2.5 pb-[calc(26px+env(safe-area-inset-bottom))] lg:hidden"
      >
        <ul className="flex">
          {links.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 rounded-[14px] px-4 py-1.5 ${active ? "bg-brand-100 font-bold text-brand-700" : "font-semibold text-ink-400"} ${focusClasses}`}
                >
                  <Icon aria-hidden="true" className="size-5.5" />
                  <span className="text-micro">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav aria-label="Seller navigation" className="hidden items-center gap-2 lg:flex">
        {links.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2.25 text-body-sm ${
                active
                  ? "bg-brand-100 font-extrabold text-brand-700"
                  : "font-semibold text-ink-600 hover:bg-ink-100"
              } ${focusClasses}`}
            >
              <Icon aria-hidden="true" className="size-4.5" />
              {label}
            </Link>
          );
        })}
        <Link
          href="/seller/post-food"
          className={`flex items-center gap-1.5 rounded-xl bg-brand-600 py-2.5 pr-4 pl-3.5 text-body-sm font-extrabold text-white hover:bg-brand-700 ${focusClasses}`}
        >
          <Plus aria-hidden="true" className="size-4" strokeWidth={3} />
          Post food
        </Link>
      </nav>
    </>
  );
}
