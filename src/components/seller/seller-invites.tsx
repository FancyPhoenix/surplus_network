import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import {
  acceptInviteAction,
  declineInviteAction,
} from "@/app/(seller)/seller/invites/actions";
import type { MyInvite } from "@/lib/seller/team";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Seller · Invites: accept or decline invitations to join a shop's team. */
export function SellerInvitesScreen({
  invites,
  error,
}: {
  invites: MyInvite[];
  error?: string;
}) {
  return (
    <div className="min-h-screen bg-ink-100">
      <header className="border-b border-ink-200 bg-white">
        <div className="page-container flex items-center gap-3 py-3.5">
          <Link
            href="/seller/register-shop"
            aria-label="Back"
            className={`flex size-9 items-center justify-center rounded-full bg-ink-100 text-ink-900 hover:bg-ink-200 ${focusClasses}`}
          >
            <ChevronLeft aria-hidden="true" className="size-4.5" />
          </Link>
          <h1 className="text-title font-extrabold text-ink-900">Shop invites</h1>
        </div>
      </header>

      <main className="page-container flex flex-col gap-4 py-5 lg:mx-auto lg:max-w-[720px] lg:py-10">
        {error && (
          <p role="alert" className="rounded-xl bg-danger-100 px-4 py-3 text-body-sm font-semibold text-danger-600">
            {error}
          </p>
        )}

        {invites.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-[18px] border border-ink-200 bg-white p-5">
            <p className="text-body font-bold text-ink-900">No invites right now</p>
            <p className="text-body-sm font-medium text-ink-600">
              Ask the shop owner to invite the email you signed in with. Or register your own shop.
            </p>
            <Link
              href="/seller/register-shop"
              className={`w-fit rounded-xl bg-brand-600 px-4 py-3 text-body-sm font-bold text-white hover:bg-brand-700 ${focusClasses}`}
            >
              Register a shop
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {invites.map((invite) => (
              <li
                key={invite.id}
                className="flex flex-col gap-3 rounded-[18px] border border-ink-200 bg-white p-5"
              >
                <div>
                  <p className="text-body-lg font-extrabold text-ink-900">{invite.shopName}</p>
                  <p className="text-body-sm font-medium text-ink-600">
                    Invited as {invite.role === "manager" ? "a manager" : "staff"} · expires{" "}
                    {new Date(invite.expiresAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={acceptInviteAction}>
                    <input type="hidden" name="inviteId" value={invite.id} />
                    <button
                      type="submit"
                      className={`h-11 rounded-xl bg-brand-600 px-4 text-button text-white hover:bg-brand-700 ${focusClasses}`}
                    >
                      Join shop
                    </button>
                  </form>
                  <form action={declineInviteAction}>
                    <input type="hidden" name="inviteId" value={invite.id} />
                    <button
                      type="submit"
                      className={`h-11 rounded-xl border border-ink-200 bg-white px-4 text-button text-ink-900 hover:bg-ink-100 ${focusClasses}`}
                    >
                      Decline
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
