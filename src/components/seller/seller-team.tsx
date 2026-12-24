import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import {
  changeRoleAction,
  removeMemberAction,
  revokeInviteAction,
} from "@/app/(seller)/seller/profile/team/actions";
import type { ShopTeam, TeamMember } from "@/lib/seller/team";
import { SellerProfileDesktopShell } from "./seller-profile-shell";
import { TeamInviteForm } from "./team-invite-form";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

const roleLabel: Record<TeamMember["role"], string> = {
  owner: "Owner",
  manager: "Manager",
  staff: "Staff",
};

const smallButton = `h-9 rounded-lg px-3 text-body-sm font-bold ${focusClasses}`;

function MemberRow({ member, canManage }: { member: TeamMember; canManage: boolean }) {
  const editable = canManage && member.role !== "owner";

  return (
    <li className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="truncate text-body font-bold text-ink-900">
          {member.displayName}
          {member.isYou && <span className="font-medium text-ink-400"> (you)</span>}
        </p>
        {member.email && (
          <p className="truncate text-body-sm font-medium text-ink-600">{member.email}</p>
        )}
      </div>

      {editable ? (
        <div className="flex flex-wrap items-center gap-2">
          <form action={changeRoleAction} className="flex items-center gap-2">
            <input type="hidden" name="userId" value={member.userId} />
            <label className="sr-only" htmlFor={`role-${member.userId}`}>
              Role for {member.displayName}
            </label>
            <select
              id={`role-${member.userId}`}
              name="role"
              defaultValue={member.role}
              className={`h-9 rounded-lg border border-ink-200 bg-white px-2 text-body-sm text-ink-900 ${focusClasses}`}
            >
              <option value="manager">Manager</option>
              <option value="staff">Staff</option>
            </select>
            <button type="submit" className={`${smallButton} border border-ink-200 bg-white text-ink-900 hover:bg-ink-100`}>
              Save
            </button>
          </form>
          <form action={removeMemberAction}>
            <input type="hidden" name="userId" value={member.userId} />
            <button type="submit" className={`${smallButton} text-danger-600 hover:bg-danger-100`}>
              Remove
            </button>
          </form>
        </div>
      ) : (
        <span className="w-fit rounded-full bg-brand-100 px-2.5 py-1 text-micro font-bold text-brand-700">
          {roleLabel[member.role]}
        </span>
      )}
    </li>
  );
}

function TeamContent({ team, error }: { team: ShopTeam; error?: string }) {
  const you = team.members.find((m) => m.isYou);

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <p role="alert" className="rounded-xl bg-danger-100 px-4 py-3 text-body-sm font-semibold text-danger-600">
          {error}
        </p>
      )}

      <section className="flex flex-col gap-2" aria-labelledby="team-members">
        <h2 id="team-members" className="text-body-lg font-extrabold text-ink-900">
          Members
        </h2>
        <ul className="divide-y divide-ink-200">
          {team.members.map((member) => (
            <MemberRow key={member.userId} member={member} canManage={team.canManage} />
          ))}
        </ul>
      </section>

      {team.canManage ? (
        <>
          <section className="flex flex-col gap-3" aria-labelledby="team-invite">
            <h2 id="team-invite" className="text-body-lg font-extrabold text-ink-900">
              Invite someone
            </h2>
            <p className="text-body-sm font-medium text-ink-600">
              They join by signing in as a seller with this email. Invites last 7 days.
            </p>
            <TeamInviteForm />
          </section>

          {team.invites.length > 0 && (
            <section className="flex flex-col gap-2" aria-labelledby="team-pending">
              <h2 id="team-pending" className="text-body-lg font-extrabold text-ink-900">
                Pending invites
              </h2>
              <ul className="divide-y divide-ink-200">
                {team.invites.map((invite) => (
                  <li key={invite.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body font-bold text-ink-900">{invite.email}</p>
                      <p className="text-body-sm font-medium text-ink-600">
                        {roleLabel[invite.role]} ·{" "}
                        {invite.expired
                          ? "Expired: invite again to renew"
                          : `Expires ${new Date(invite.expiresAt).toLocaleDateString()}`}
                      </p>
                    </div>
                    <form action={revokeInviteAction}>
                      <input type="hidden" name="inviteId" value={invite.id} />
                      <button type="submit" className={`${smallButton} text-danger-600 hover:bg-danger-100`}>
                        Cancel
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        you && (
          <section className="flex flex-col gap-2 rounded-xl bg-ink-100 p-4">
            <p className="text-body-sm font-medium text-ink-600">
              You are {you.role === "manager" ? "a manager" : "staff"} at {team.shopName}. Only the
              owner can invite or remove people.
            </p>
            <form action={removeMemberAction}>
              <input type="hidden" name="userId" value={you.userId} />
              <input type="hidden" name="leaving" value="yes" />
              <button type="submit" className={`${smallButton} text-danger-600 hover:bg-danger-100`}>
                Leave this shop
              </button>
            </form>
          </section>
        )
      )}
    </div>
  );
}

/** Seller · Team (mobile page + desktop settings panel). */
export function SellerTeamScreen({
  team,
  approvalLabel,
  shopPreviewHref,
  error,
}: {
  team: ShopTeam;
  approvalLabel: string;
  shopPreviewHref: string;
  error?: string;
}) {
  const subtitle = team.canManage
    ? "Invite managers and staff to help run your shop"
    : "The people who run this shop";

  return (
    <>
      <div className="min-h-screen bg-ink-100 lg:hidden">
        <header className="border-b border-ink-200 bg-white px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/seller/profile"
              aria-label="Back"
              className={`flex size-9 items-center justify-center rounded-full bg-ink-100 text-ink-900 hover:bg-ink-200 ${focusClasses}`}
            >
              <ChevronLeft aria-hidden="true" className="size-4.5" />
            </Link>
            <h1 className="text-title font-extrabold text-ink-900">Team</h1>
          </div>
        </header>
        <main className="px-4 py-5">
          <div className="rounded-[18px] border border-ink-200 bg-white p-4">
            <TeamContent team={team} error={error} />
          </div>
        </main>
      </div>

      <SellerProfileDesktopShell
        shopName={team.shopName}
        approvalLabel={approvalLabel}
        shopPreviewHref={shopPreviewHref}
        active="team"
        title="Team"
        subtitle={subtitle}
      >
        <TeamContent team={team} error={error} />
      </SellerProfileDesktopShell>
    </>
  );
}
