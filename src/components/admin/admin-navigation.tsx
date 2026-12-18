"use client";

import {
  Flag,
  Store,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Shop approvals", icon: Store, count: 3 },
  { href: "/admin/reports", label: "Reports", icon: Flag, count: 2 },
] as const;

export function AdminNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav
        aria-label="Review navigation"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-ink-200 bg-white px-2 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-sm grid-cols-2">
          {links.map(({ href, label, icon: Icon, count }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-badge px-1 text-caption font-bold text-ink-600 aria-[current=page]:text-brand-700"
                >
                  <Icon aria-hidden="true" size={20} strokeWidth={2} />
                  <span className="flex items-center gap-1">
                    {label}
                    <span className="rounded-full bg-ink-100 px-1.5 text-micro text-ink-600">
                      {count}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Review navigation" className="mt-8 px-4">
      <p className="mb-3 px-3 text-micro font-bold uppercase tracking-wide text-ink-600">
        Review
      </p>
      <ul className="space-y-2">
        {links.map(({ href, label, icon: Icon, count }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-body font-bold text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900 aria-[current=page]:bg-brand-100 aria-[current=page]:text-brand-700"
              >
                <Icon aria-hidden="true" size={20} strokeWidth={2} />
                <span className="flex-1">{label}</span>
                <span className="rounded-full bg-ink-100 px-2 py-0.5 text-micro text-ink-600">
                  {count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
