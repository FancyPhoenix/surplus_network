"use client";

import { Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { LogOutButton } from "@/components/buyer/profile/log-out-button";

type AdminAccountMenuProps = {
  name: string;
  email: string | null;
  initials: string;
};

const itemClasses =
  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-body-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700";

/**
 * Top-right of the admin bar (Figma "Admin top bar"): the admin's email and a
 * green avatar. The avatar opens a menu to switch to the buyer account or log out.
 */
export function AdminAccountMenu({ name, email, initials }: AdminAccountMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      // Leave Escape to the log-out dialog while it is open.
      if (event.key === "Escape" && !rootRef.current?.querySelector("dialog[open]")) {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative flex items-center gap-2.5">
      {email && (
        <span className="hidden text-body-sm font-medium text-white/75 md:inline">{email}</span>
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen((value) => !value)}
        className="flex size-9 items-center justify-center rounded-full bg-brand-600 text-caption font-extrabold text-white hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {initials}
      </button>

      <div
        id={menuId}
        hidden={!open}
        className="absolute top-full right-0 z-40 mt-2 w-64 rounded-card border border-ink-200 bg-white p-2 text-ink-900 shadow-card"
      >
        <div className="border-b border-ink-200 px-3 pt-1.5 pb-2.5">
          <p className="truncate text-body-sm font-bold">{name}</p>
          {email && <p className="truncate text-caption font-medium text-ink-600">{email}</p>}
        </div>
        <ul className="flex flex-col gap-0.5 pt-1.5">
          <li>
            <Link href="/" onClick={() => setOpen(false)} className={`${itemClasses} font-semibold text-ink-900 hover:bg-ink-100`}>
              <Store aria-hidden="true" className="size-4.5 text-brand-600" />
              Switch to buyer account
            </Link>
          </li>
          <li>
            <LogOutButton
              className={`${itemClasses} font-bold text-danger-600 hover:bg-danger-100`}
              iconClassName="size-4.5"
            />
          </li>
        </ul>
      </div>
    </div>
  );
}
