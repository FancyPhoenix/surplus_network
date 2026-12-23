"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  submitDisplayName,
  type DisplayNameState,
} from "@/app/(buyer)/profile/name/actions";

const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

const initialState: DisplayNameState = { status: "idle" };

/** Edits the signed-in user's display name. */
export function DisplayNameForm({ currentName, maxLength }: { currentName: string; maxLength: number }) {
  const [state, action, pending] = useActionState(submitDisplayName, initialState);

  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="display-name" className="text-body-sm font-bold text-ink-900">
          Display name
        </label>
        <input
          id="display-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={maxLength}
          defaultValue={state.status === "error" ? state.name : currentName}
          aria-invalid={state.status === "error"}
          aria-describedby="display-name-help"
          className={`h-12 rounded-xl border border-ink-200 bg-white px-3.5 text-body text-ink-900 ${focusClasses}`}
        />
        <p id="display-name-help" className="text-caption font-medium text-ink-600">
          Shown on your profile and, if you help run a shop, to your team. Up to {maxLength}{" "}
          characters.
        </p>
      </div>

      {state.status === "error" && state.message && (
        <p role="alert" className="text-body-sm font-semibold text-danger-600">
          {state.message}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className={`h-12 flex-1 rounded-btn bg-brand-600 px-4 text-button text-white hover:bg-brand-700 disabled:opacity-60 lg:flex-none ${focusClasses}`}
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <Link
          href="/profile"
          className={`flex h-12 items-center justify-center rounded-btn border border-ink-200 bg-white px-4 text-button text-ink-900 hover:bg-ink-100 ${focusClasses}`}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
