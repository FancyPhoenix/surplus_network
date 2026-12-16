"use client";

import { Clock, House, Plus, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const myShopPath = "/seller/my-shop";

const links = [
  { href: "/", label: "Home", icon: House },
  { href: "/seller/profile", label: "Profile", icon: UserRound },
] as const;

export function SellerHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-ink-200 bg-white">
      <div className="page-container flex flex-wrap items-center justify-between gap-3 py-4 lg:flex-nowrap">
        <nav aria-label="Seller navigation" className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              href={myShopPath}
              aria-current={pathname === myShopPath ? "page" : undefined}
              className="inline-flex items-center gap-3 rounded-xl text-title hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 aria-[current=page]:text-brand-700"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-700 text-white">
                <Store aria-hidden="true" size={18} />
              </span>
              <span><span className="sr-only">My Shop, </span>Shwe Bakery</span>
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-warn-100 px-2 py-1 text-caption font-bold whitespace-nowrap text-warn-700">
              <Clock aria-hidden="true" size={12} />
              Pending review
            </span>
          </div>

          <ul className="fixed inset-x-0 bottom-0 z-10 mx-auto flex items-center justify-around gap-2 border-t border-ink-200 bg-white pt-3 pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] lg:static lg:ml-auto lg:mr-0 lg:justify-end lg:border-0 lg:p-0">
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="flex min-h-13 w-18 flex-col items-center justify-center gap-1 rounded-xl text-caption font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 aria-[current=page]:bg-brand-100 aria-[current=page]:font-bold aria-[current=page]:text-brand-700 lg:min-h-9 lg:w-auto lg:flex-row lg:gap-2 lg:px-4 lg:text-body"
                >
                  <Icon aria-hidden="true" className="size-5 lg:size-4" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          disabled
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-btn bg-brand-600 px-4 text-body font-extrabold text-white disabled:opacity-40"
        >
          <Plus aria-hidden="true" size={16} />
          Post food
        </button>
      </div>
    </header>
  );
}
