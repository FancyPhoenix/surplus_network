"use client";

import { House, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home", icon: House },
  { href: "/shops", label: "Shops", icon: Store },
  { href: "/profile", label: "Profile", icon: UserRound },
] as const;

const tabClasses =
  "flex min-h-13 w-18 flex-col items-center justify-center gap-1 rounded-badge text-caption font-medium text-ink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 max-lg:hover:bg-ink-100 max-lg:aria-[current=page]:bg-brand-100 max-lg:aria-[current=page]:font-bold max-lg:aria-[current=page]:text-brand-700 lg:min-h-10";

const desktopLinkClasses =
  "lg:w-auto lg:flex-row lg:gap-2 lg:rounded-xl lg:px-3 lg:text-body-lg lg:font-bold lg:hover:bg-ink-100 lg:hover:text-ink-900 lg:aria-[current=page]:bg-brand-100 lg:aria-[current=page]:text-brand-700";

const desktopAvatarClasses =
  "lg:size-10 lg:rounded-full lg:bg-brand-600 lg:text-body lg:font-extrabold lg:text-white lg:hover:bg-brand-700 lg:focus-visible:outline-offset-4 lg:aria-[current=page]:ring-2 lg:ring-brand-700 lg:ring-offset-2";

/** `initials`: the signed-in user's, for the desktop avatar; null when signed out. */
export function BuyerNavigation({ initials }: { initials: string | null }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Buyer navigation"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-ink-200 bg-white lg:static lg:ml-auto lg:border-0"
    >
      <ul className="mx-auto grid max-w-tablet grid-cols-3 items-center justify-items-center pt-3 pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] lg:flex lg:justify-end lg:gap-2 lg:p-0">
        {links.map(({ href, label, icon: Icon }) => {
          const isProfile = href === "/profile";

          return (
            <li key={href} className={isProfile ? "lg:ml-2" : undefined}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`${tabClasses} ${isProfile ? desktopAvatarClasses : desktopLinkClasses}`}
              >
                <Icon
                  aria-hidden="true"
                  className={
                    isProfile && initials ? "size-5 lg:hidden" : "size-5 lg:size-4.5"
                  }
                />
                <span className={isProfile ? "lg:sr-only" : undefined}>
                  {label}
                </span>
                {isProfile && initials && (
                  <span aria-hidden="true" className="hidden lg:inline">
                    {initials}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
