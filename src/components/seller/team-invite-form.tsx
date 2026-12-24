"use client";

import { useActionState } from "react";
import {
  submitInvite,
  type InviteFormState,
} from "@/app/(seller)/seller/profile/team/actions";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

const initialState: InviteFormState = { status: "idle" };

/** Owner-only form: invite a manager or staff member by email. */
export function TeamInviteForm() {
  const [state, action, pending] = useActionState(submitInvite, initialState);

  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="invite-email" className="text-body-sm font-bold text-ink-900">
          Email
        </label>
        <input
          id="invite-email"
          name="email"
          type="email"
          autoComplete="off"
          required
          defaultValue={state.status === "error" ? state.email : ""}
          key={state.status === "sent" ? state.message : "invite-email"}
          placeholder="teammate@example.com"
          aria-invalid={state.status === "error"}
          aria-describedby={state.message ? "invite-message" : undefined}
          className={`h-12 rounded-xl border border-ink-200 bg-white px-3.5 text-body text-ink-900 placeholder:text-ink-400 ${focusClasses}`}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="invite-role" className="text-body-sm font-bold text-ink-900">
          Role
        </label>
        <select
          id="invite-role"
          name="role"
          defaultValue="staff"
          className={`h-12 rounded-xl border border-ink-200 bg-white px-3 text-body text-ink-900 ${focusClasses}`}
        >
          <option value="staff">Staff: update quantities, mark sold out</option>
          <option value="manager">Manager: also post and edit food, edit shop details</option>
        </select>
      </div>

      {state.message && (
        <p
          id="invite-message"
          role={state.status === "error" ? "alert" : "status"}
          className={`text-body-sm font-semibold ${state.status === "error" ? "text-danger-600" : "text-brand-700"}`}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className={`h-12 rounded-xl bg-brand-600 px-4 text-button text-white hover:bg-brand-700 disabled:opacity-60 ${focusClasses}`}
      >
        {pending ? "Sending…" : "Send invite"}
      </button>
    </form>
  );
}
