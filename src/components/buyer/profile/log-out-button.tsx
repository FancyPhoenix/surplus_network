"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { authClient } from "@/lib/auth/client";

type LogOutButtonProps = {
  /** Styles for the trigger, which differ between the sidebar and the mobile profile. */
  className: string;
  iconClassName: string;
};

/** Log out link plus its confirmation dialog (Figma "Log out (confirm)"). */
export function LogOutButton({ className, iconClassName }: LogOutButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function confirmLogOut() {
    setPending(true);
    try {
      await authClient.signOut();
    } finally {
      setPending(false);
      dialogRef.current?.close();
      router.push("/sign-in");
      router.refresh();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={className}
      >
        <LogOut aria-hidden="true" className={iconClassName} />
        Log out
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="log-out-title"
        aria-describedby="log-out-description"
        // Clicking the scrim (the dialog itself, outside its content) cancels.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[calc(100%-3rem)] max-w-[400px] rounded-dialog bg-white p-0 backdrop:bg-ink-900/50"
      >
        <div className="flex flex-col items-center gap-3.5 px-5 pt-6 pb-5 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-danger-100 text-danger-500">
            <LogOut aria-hidden="true" className="size-6" />
          </span>
          <h2 id="log-out-title" className="text-h3 text-ink-900">
            Log out?
          </h2>
          <p id="log-out-description" className="text-body-sm font-medium text-ink-600">
            You’ll need a new email code to sign in again.
          </p>
          <div className="flex w-full gap-2.5 pt-1.5">
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="flex-1 rounded-btn border-[1.5px] border-ink-200 bg-white px-3 py-3.5 text-body-lg font-bold text-ink-900 hover:bg-ink-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmLogOut}
              disabled={pending}
              className="flex-1 rounded-btn bg-danger-500 px-3 py-3.5 text-body-lg font-extrabold text-white hover:bg-danger-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-50"
            >
              {pending ? "Logging out…" : "Log out"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
