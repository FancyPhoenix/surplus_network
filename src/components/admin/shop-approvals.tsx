"use client";

import {
  CheckCircle2,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  Store,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { StoredPhoto } from "@/components/stored-photo";

type Shop = {
  id: string;
  name: string;
  kind: string;
  area: string;
  submitted: string;
  address: string;
  phone: string;
  email: string;
  /** Address of the owner's shop photo; null when none was uploaded. */
  photoUrl: string | null;
  locationSet: boolean;
};

const rejectionReasons = [
  "Photo doesn’t show a real shop",
  "Address or map pin looks wrong",
  "Duplicate or fake shop",
  "Something else",
];

/** Nothing is confirmed until the admin ticks it, for every shop. */
const NO_CHECKS = [false, false, false];

export function ShopApprovals() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [checks, setChecks] = useState(NO_CHECKS);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectSubmitting, setRejectSubmitting] = useState(false);
  const [approveSubmitting, setApproveSubmitting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [ownerMessage, setOwnerMessage] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedShop = shops.find((shop) => shop.id === selectedId);

  useEffect(() => {
    let cancelled = false;

    async function fetchShops() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/shops/pending", {
          headers: { "Cache-Control": "no-store" },
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error ?? "Failed to load pending shops.");
        }
        const data = await res.json();
        if (!cancelled) {
          setShops(Array.isArray(data.shops) ? data.shops : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load pending shops.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchShops();
    return () => {
      cancelled = true;
    };
  }, []);

  async function approveShop() {
    if (!selectedShop || approveSubmitting) return;

    setApproveSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/shops/${selectedShop.id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Failed to approve shop.");
      }
      setMessage(`${selectedShop.name} approved.`);
      setChecks(NO_CHECKS); // the next shop is selected automatically
      setShops((current) => {
        const next = current.filter((shop) => shop.id !== selectedShop.id);
        setSelectedId((id) => (id === selectedShop.id ? (next[0]?.id ?? "") : id));
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to approve shop.");
    } finally {
      setApproveSubmitting(false);
    }
  }

  async function rejectShop() {
    if (!selectedShop || !rejectionReason || rejectSubmitting) return;

    setRejectSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/shops/${selectedShop.id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: rejectionReason,
          message: ownerMessage,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Failed to reject shop.");
      }
      setMessage(`${selectedShop.name} rejected.`);
      setChecks(NO_CHECKS);
      setShops((current) => {
        const next = current.filter((shop) => shop.id !== selectedShop.id);
        setSelectedId((id) => (id === selectedShop.id ? (next[0]?.id ?? "") : id));
        return next;
      });
      setRejectDialogOpen(false);
      setRejectionReason("");
      setOwnerMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reject shop.");
    } finally {
      setRejectSubmitting(false);
    }
  }

  function openRejectDialog() {
    setRejectionReason("");
    setOwnerMessage("");
    setRejectDialogOpen(true);
  }

  function closeRejectDialog() {
    if (rejectSubmitting) return;
    setRejectDialogOpen(false);
    setRejectionReason("");
    setOwnerMessage("");
  }

  function toggleCheck(index: number) {
    setChecks((current) =>
      current.map((checked, itemIndex) =>
        itemIndex === index ? !checked : checked,
      ),
    );
  }

  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-[minmax(300px,340px)_minmax(0,1fr)] lg:gap-7">
        <section aria-labelledby="shop-approvals-title">
          <div className="mb-4">
            <h1 id="shop-approvals-title" className="text-title">
              Shop approvals
            </h1>
            <p className="mt-1 text-caption text-ink-600">
              {shops.length} waiting · oldest first
            </p>
          </div>

          {loading ? (
            <div className="rounded-card border border-ink-200 bg-white p-5 text-center">
              <p className="text-body-sm text-ink-600">Loading pending shops…</p>
            </div>
          ) : error ? (
            <div className="rounded-card border border-ink-200 bg-white p-5 text-center text-danger-600">
              <p className="text-body-sm">{error}</p>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {shops.map((shop) => (
                  <li key={shop.id}>
                    <button
                      type="button"
                      aria-pressed={selectedId === shop.id}
                      onClick={() => {
                        setSelectedId(shop.id);
                        setChecks(NO_CHECKS);
                        setMessage("");
                        setError(null);
                      }}
                      className="flex min-h-[78px] w-full items-center gap-3 rounded-card border border-ink-200 bg-white p-3 text-left shadow-card transition-colors hover:border-brand-500 aria-pressed:border-2 aria-pressed:border-brand-600"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                        <Store aria-hidden="true" size={20} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-body-sm font-bold">
                          {shop.name}
                        </span>
                        <span className="mt-0.5 block truncate text-caption text-ink-600">
                          {shop.kind} · {shop.area} · {shop.submitted}
                        </span>
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-micro font-bold ${
                            shop.locationSet
                              ? "bg-brand-100 text-brand-700"
                              : "bg-warn-100 text-warn-700"
                          }`}
                        >
                          {shop.locationSet ? "Location set" : "No location yet"}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {shops.length === 0 && (
                <div className="rounded-card border border-ink-200 bg-white p-5 text-center">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mx-auto text-brand-600"
                    size={28}
                  />
                  <p className="mt-2 text-body-sm font-bold">All caught up</p>
                  <p className="mt-1 text-caption text-ink-600">
                    No shop approvals are waiting.
                  </p>
                </div>
              )}
            </>
          )}
        </section>

        {selectedShop ? (
          <section aria-labelledby="selected-shop-title" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="selected-shop-title" className="text-h3">
                  {selectedShop.name}
                </h2>
                <p className="mt-1 text-caption text-ink-600">
                  {selectedShop.kind} · Submitted {selectedShop.submitted}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={approveSubmitting || rejectSubmitting}
                  onClick={openRejectDialog}
                  className="h-10 rounded-btn border border-danger-500 bg-white px-4 text-body-sm font-bold text-danger-600 hover:bg-danger-100 disabled:opacity-60"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={approveSubmitting || rejectSubmitting}
                  onClick={approveShop}
                  className="h-10 rounded-btn bg-brand-600 px-4 text-body-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {approveSubmitting ? "Approving…" : "Approve shop"}
                </button>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(260px,1fr)]">
              <div className="relative flex min-h-[250px] items-center justify-center overflow-hidden rounded-card bg-brand-100 p-6 text-center text-brand-700">
                {selectedShop.photoUrl ? (
                  <StoredPhoto
                    src={selectedShop.photoUrl}
                    alt={`Shop photo uploaded by the owner of ${selectedShop.name}`}
                    sizes="(min-width: 1280px) 50vw, 100vw"
                  />
                ) : (
                  <div>
                    <ImageIcon
                      aria-hidden="true"
                      size={30}
                      className="mx-auto"
                      strokeWidth={1.8}
                    />
                    <p className="mt-2 text-caption font-bold">
                      No shop photo uploaded
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-card border border-ink-200 bg-white p-4 shadow-card">
                <InfoRow icon={MapPin} label="Address">
                  {selectedShop.address}
                </InfoRow>
                <InfoRow icon={MapPin} label="Shop location">
                  Set by the owner from inside the shop
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(selectedShop.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-2 inline-flex rounded-full bg-brand-100 px-2 py-1 text-micro font-bold text-brand-700"
                  >
                    Map
                  </a>
                </InfoRow>
                <InfoRow icon={Phone} label="Contact phone">
                  <a
                    href={`tel:${selectedShop.phone.replace(/\s/g, "")}`}
                    className="font-bold text-ink-900"
                  >
                    {selectedShop.phone} <span className="text-brand-700">Call</span>
                  </a>
                </InfoRow>
                <InfoRow icon={Mail} label="Owner email" last>
                  <a
                    href={`mailto:${selectedShop.email}`}
                    className="break-all font-bold text-ink-900"
                  >
                    {selectedShop.email}
                  </a>
                </InfoRow>
              </div>
            </div>

            <section className="mt-4 rounded-card border border-ink-200 bg-white p-4 shadow-card">
              <h3 className="text-body-sm font-bold">Before approving</h3>
              <ul className="mt-3 space-y-2">
                {[
                  "The photo shows a real shop front or sign",
                  "The address matches the photo and map pin",
                  "Someone answered the contact phone",
                ].map((text, index) => (
                  <li key={text}>
                    <label className="flex cursor-pointer items-start gap-2 text-caption text-ink-900">
                      <input
                        type="checkbox"
                        checked={checks[index]}
                        onChange={() => toggleCheck(index)}
                        className="mt-0.5 size-4 accent-brand-600"
                      />
                      {text}
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          </section>
        ) : (
          <div className="hidden min-h-80 items-center justify-center rounded-card border border-ink-200 bg-white text-center text-caption text-ink-600 lg:flex">
            Select a shop to review its details.
          </div>
        )}
      </div>

      {message && (
        <p
          role="status"
          className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full bg-ink-900 px-4 py-3 text-body-sm font-bold text-white shadow-toast lg:bottom-6"
        >
          {message}
        </p>
      )}

      {rejectDialogOpen && selectedShop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4"
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-title"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-dialog bg-white p-6 shadow-toast"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="reject-title" className="text-h3">
                  Reject this shop?
                </h2>
                <p className="mt-2 text-body-sm text-ink-600">
                  {selectedShop.name} will not be able to publish listings.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close rejection dialog"
                onClick={closeRejectDialog}
                disabled={rejectSubmitting}
                className="flex size-9 items-center justify-center rounded-xl text-ink-600 hover:bg-ink-100 disabled:opacity-50"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <fieldset className="mt-5">
              <legend className="text-body-sm font-bold">
                Reason for rejection
              </legend>
              <div className="mt-2 space-y-2">
                {rejectionReasons.map((reason) => (
                  <label
                    key={reason}
                    className="flex cursor-pointer items-center gap-3 rounded-btn border border-ink-200 p-3 text-body-sm hover:bg-ink-100"
                  >
                    <input
                      type="radio"
                      name="rejection-reason"
                      value={reason}
                      checked={rejectionReason === reason}
                      onChange={() => setRejectionReason(reason)}
                      className="size-4 accent-danger-600"
                    />
                    {reason}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="mt-4 grid gap-2">
              <span className="text-body-sm font-bold">
                Message to the owner (optional)
              </span>
              <textarea
                rows={3}
                value={ownerMessage}
                onChange={(event) => setOwnerMessage(event.target.value)}
                placeholder="Tell the shop owner what needs to be corrected"
                className="resize-y rounded-btn border border-ink-200 p-3 text-body outline-none focus:border-brand-600"
              />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeRejectDialog}
                disabled={rejectSubmitting}
                className="h-11 rounded-btn border border-ink-200 px-4 text-body-sm font-bold hover:bg-ink-100 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={rejectShop}
                disabled={!rejectionReason || rejectSubmitting}
                className="h-11 rounded-btn bg-danger-500 px-4 text-body-sm font-bold text-white hover:bg-danger-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {rejectSubmitting ? "Rejecting…" : "Reject shop"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  children,
  last = false,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={`flex gap-3 py-3 ${
        last ? "" : "border-b border-ink-200"
      }`}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
        <Icon aria-hidden="true" size={16} />
      </span>
      <div className="min-w-0">
        <p className="text-caption text-ink-600">{label}</p>
        <div className="mt-0.5 text-body-sm">{children}</div>
      </div>
    </div>
  );
}
