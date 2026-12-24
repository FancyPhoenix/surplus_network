"use client";

import {
  Flag,
  History,
  ShieldCheck,
  Store,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = { href: string; label: string; short: string; icon: LucideIcon };

const groups: { title: string; links: NavLink[] }[] = [
  {
    title: "Review",
    links: [
      { href: "/admin", label: "Shop approvals", short: "Shops", icon: Store },
      { href: "/admin/reports", label: "Reports", short: "Reports", icon: Flag },
    ],
  },
  {
    title: "Team",
    links: [
      { href: "/admin/admins", label: "Admins", short: "Admins", icon: ShieldCheck },
      { href: "/admin/activity", label: "Activity", short: "Activity", icon: History },
    ],
  },
] as const;

const links: NavLink[] = groups.flatMap((group) => group.links);

export function AdminNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav
        aria-label="Admin navigation"
        className="admin-mobile-navigation border-b border-ink-200 bg-white px-4 lg:hidden"
      >
        <ul className="mx-auto flex max-w-[640px]">
          {links.map(({ href, short, icon: Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);

            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="flex min-h-12 items-center justify-center gap-2 border-b-2 border-transparent px-2 text-caption font-bold text-ink-600 aria-[current=page]:border-brand-600 aria-[current=page]:text-brand-700"
                >
                  <Icon aria-hidden="true" size={18} strokeWidth={2} />
                  <span className="flex items-center gap-1 whitespace-nowrap">{short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Admin navigation" className="mt-8 flex flex-col gap-7 px-4">
      {groups.map((group) => (
        <div key={group.title}>
          <p className="mb-3 px-3 text-micro font-bold uppercase tracking-wide text-ink-600">
            {group.title}
          </p>
          <ul className="space-y-2">
            {group.links.map(({ href, label, icon: Icon }) => {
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
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
