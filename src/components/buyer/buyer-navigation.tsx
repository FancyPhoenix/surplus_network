"use client";

import { House, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { currentBuyer } from "@/lib/buyer/mock-data";

const links = [
  { href: "/", label: "Home", icon: House },
  { href: "/shops", label: "Shops", icon: Store },
  { href: "/profile", label: "Profile", icon: UserRound },
] as const;

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

// Mobile: bottom tab bar (Figma "Bottom nav").
const tabClasses =
  "flex min-h-13 w-18 flex-col items-center justify-center gap-1 rounded-btn text-micro font-semibold text-ink-600 max-lg:hover:bg-ink-100 max-lg:aria-[current=page]:bg-brand-100 max-lg:aria-[current=page]:font-bold max-lg:aria-[current=page]:text-brand-700";

// Desktop: links in the top nav.
const desktopLinkClasses =
  "lg:min-h-0 lg:w-auto lg:flex-row lg:gap-1.5 lg:rounded-xl lg:px-3.5 lg:py-2 lg:text-body lg:hover:bg-ink-100 lg:hover:text-ink-900 lg:aria-[current=page]:bg-brand-100 lg:aria-[current=page]:font-extrabold lg:aria-[current=page]:text-brand-700";

/** Home also covers food pages; Profile also covers its settings screens. */
function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/food/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Sub-screens with their own back button or action bar hide the mobile tab bar. */
function hidesTabBar(pathname: string) {
  return pathname.startsWith("/food/") || pathname.startsWith("/profile/");
}

export function BuyerNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Buyer navigation"
      className={`fixed inset-x-0 bottom-0 z-10 border-t border-ink-200 bg-white lg:static lg:shrink-0 lg:border-0 ${hidesTabBar(pathname) ? "max-lg:hidden" : ""}`}
    >
      <ul className="mx-auto grid max-w-tablet grid-cols-3 items-center justify-items-center pt-2.5 pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] lg:flex lg:gap-2 lg:p-0">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className={`${tabClasses} ${desktopLinkClasses} ${focusClasses}`}
            >
              <Icon aria-hidden="true" className="size-5.5 lg:size-4.5" />
              {label}
            </Link>
          </li>
        ))}
        <li className="hidden lg:block">
          <Link
            href="/profile"
            aria-label="Your account"
            className={`flex size-10 items-center justify-center rounded-full bg-brand-600 text-body font-extrabold text-white hover:bg-brand-700 ${focusClasses}`}
          >
            {currentBuyer.initials}
          </Link>
        </li>
      </ul>
    </nav>
  );
}
