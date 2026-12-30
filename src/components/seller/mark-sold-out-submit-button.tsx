"use client";

import { useFormStatus } from "react-dom";

/** Confirm button with pending feedback; the form action does the mutation. */
export function MarkSoldOutSubmitButton({
  label,
  disabled = false,
}: {
  label: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="flex flex-1 items-start justify-center rounded-btn bg-danger-500 px-3 py-3.5 text-body-lg font-extrabold text-white hover:bg-danger-600 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
    >
      {pending ? "Marking…" : label}
    </button>
  );
}
