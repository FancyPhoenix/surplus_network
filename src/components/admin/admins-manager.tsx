"use client";

import { ShieldCheck, UserPlus } from "lucide-react";
import { useState } from "react";
import type { AdminListItem } from "@/lib/admin/admins";

type Admin = AdminListItem & { isYou: boolean };

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Admins page: everyone with admin access, add by email, remove (not yourself). */
export function AdminsManager({ initialAdmins }: { initialAdmins: Admin[] }) {
  const [admins, setAdmins] = useState(initialAdmins);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setAdding(true);
    setAddError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = (await res.json().catch(() => ({}))) as { admin?: AdminListItem; error?: string };
      if (!res.ok || !body.admin) throw new Error(body.error ?? "Couldn’t add that admin. Please try again.");
      const added = body.admin;
      setAdmins((list) => [...list, { ...added, isYou: false }].sort((a, b) => a.name.localeCompare(b.name)));
      setEmail("");
      setNotice(`${added.name} is now an admin.`);
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Couldn’t add that admin. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  async function remove(admin: Admin) {
    setRemoving(admin.id);
    setRemoveError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/admins/${admin.id}`, { method: "DELETE" });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error ?? "Couldn’t remove that admin. Please try again.");
      setAdmins((list) => list.filter((a) => a.id !== admin.id));
      setNotice(`${admin.name} is no longer an admin.`);
    } catch (err) {
      setRemoveError(err instanceof Error ? err.message : "Couldn’t remove that admin. Please try again.");
    } finally {
      setRemoving(null);
      setConfirming(null);
    }
  }

  return (
    <div className="flex max-w-[720px] flex-col gap-5">
      <div>
        <h1 className="text-title">Admins</h1>
        <p className="mt-1 text-caption text-ink-600">
          Admins can approve shops, handle reports and add or remove other admins. Every change is
          recorded in Activity.
        </p>
      </div>

      <form onSubmit={add} className="flex flex-col gap-2 rounded-card border border-ink-200 bg-white p-4">
        <label htmlFor="new-admin-email" className="text-body-sm font-bold text-ink-900">
          Add an admin
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="new-admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="their.email@example.com"
            autoComplete="off"
            aria-describedby="new-admin-hint"
            className={`min-w-0 flex-1 rounded-btn border-[1.5px] border-ink-200 px-3.5 py-3 text-body font-medium text-ink-900 placeholder:text-ink-400 ${focusClasses}`}
          />
          <button
            type="submit"
            disabled={adding}
            className={`flex items-center justify-center gap-2 rounded-btn bg-brand-600 px-5 py-3 text-body-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
          >
            <UserPlus aria-hidden="true" className="size-4" />
            {adding ? "Adding…" : "Make admin"}
          </button>
        </div>
        <p id="new-admin-hint" className="text-micro font-medium text-ink-400">
          They need to have signed in to Surplus at least once. Only add people you trust: admins
          have full control of the admin panel.
        </p>
        {addError && (
          <p role="alert" className="text-caption font-semibold text-danger-600">
            {addError}
          </p>
        )}
      </form>

      {notice && (
        <p role="status" className="rounded-btn bg-brand-100 px-4 py-3 text-body-sm font-bold text-brand-700">
          {notice}
        </p>
      )}
      {removeError && (
        <p role="alert" className="text-caption font-semibold text-danger-600">
          {removeError}
        </p>
      )}

      <section aria-labelledby="admin-list-title" className="rounded-card border border-ink-200 bg-white">
        <h2 id="admin-list-title" className="border-b border-ink-200 px-4 py-3 text-body-sm font-extrabold text-ink-900">
          {admins.length} {admins.length === 1 ? "admin" : "admins"}
        </h2>
        <ul className="divide-y divide-ink-200">
          {admins.map((admin) => (
            <li key={admin.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <ShieldCheck aria-hidden="true" className="size-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-sm font-bold text-ink-900">
                  {admin.name}
                  {admin.isYou && <span className="ml-1.5 font-medium text-ink-400">(you)</span>}
                </p>
                <p className="truncate text-caption text-ink-600">{admin.email ?? "No email on file"}</p>
              </div>
              {admin.isYou ? null : confirming === admin.id ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void remove(admin)}
                    disabled={removing === admin.id}
                    className={`rounded-btn bg-danger-600 px-3 py-2 text-caption font-bold text-white hover:opacity-90 disabled:opacity-50 ${focusClasses}`}
                  >
                    {removing === admin.id ? "Removing…" : `Remove ${admin.name.split(" ")[0]}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(null)}
                    className={`rounded-btn px-3 py-2 text-caption font-bold text-ink-600 hover:bg-ink-100 ${focusClasses}`}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(admin.id)}
                  aria-label={`Remove admin access for ${admin.name}`}
                  className={`rounded-btn border border-ink-200 px-3 py-2 text-caption font-bold text-ink-600 hover:border-danger-500 hover:text-danger-600 ${focusClasses}`}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
