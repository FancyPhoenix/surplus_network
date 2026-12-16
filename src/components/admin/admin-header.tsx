"use client";

import { Flag, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Shops", icon: Store },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/profile", label: "Profile", icon: UserRound },
] as const;

export function AdminHeader() {
  const pathname = usePathname();

  return (
    <header className="bg-ink-900 text-white">
      <div className="page-container flex items-center justify-between gap-3 py-4">
        <span className="text-title">Surplus Network Admin</span>
        <nav
          aria-label="Admin navigation"
          className="fixed inset-x-0 bottom-0 z-10 bg-ink-900 lg:static"
        >
          <ul className="mx-auto grid max-w-tablet grid-cols-3 items-center justify-items-center pt-3 pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] lg:flex lg:gap-2 lg:p-0">
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="flex min-h-13 w-18 flex-col items-center justify-center gap-1 rounded-xl text-caption font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-[current=page]:bg-brand-100 aria-[current=page]:font-bold aria-[current=page]:text-brand-700 lg:min-h-10 lg:w-auto lg:flex-row lg:gap-2 lg:px-4 lg:text-body"
                >
                  <Icon aria-hidden="true" className="size-5 lg:size-4" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
