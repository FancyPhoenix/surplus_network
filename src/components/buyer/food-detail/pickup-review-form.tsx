"use client";

import { CircleCheck, Star } from "lucide-react";
import { useActionState, useState } from "react";
import {
  submitPickupReviewAction,
  type ReviewActionState,
} from "@/app/(buyer)/food/[id]/actions";

const initialState: ReviewActionState = { status: "idle" };
const focusClasses =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

/** Rating form shown only after the buyer has verified their pickup. */
export function PickupReviewForm({ foodId }: { foodId: string }) {
  const [state, formAction, pending] = useActionState(
    submitPickupReviewAction.bind(null, foodId),
    initialState,
  );
  const [rating, setRating] = useState(5);

  if (state.status === "sent") {
    return (
      <section
        aria-label="Review sent"
        className="flex items-center gap-2 rounded-card bg-brand-100 px-4 py-3 text-body-sm font-bold text-brand-700"
      >
        <CircleCheck aria-hidden="true" className="size-4.5 shrink-0" />
        Thanks! Your review has been saved.
      </section>
    );
  }

  return (
    <section
      aria-labelledby="pickup-review-title"
      className="flex flex-col gap-3 rounded-card border border-ink-200 bg-white p-4"
    >
      <div className="flex flex-col gap-0.5">
        <h2 id="pickup-review-title" className="text-body font-extrabold text-ink-900">
          How was your pickup?
        </h2>
        <p className="text-caption font-medium text-ink-600">
          Share a rating for the shop now that you’ve collected in person.
        </p>
      </div>

      <form action={formAction} className="flex flex-wrap items-center gap-3">
        <fieldset className="flex items-center gap-1">
          <legend className="sr-only">Rating from 1 to 5 stars</legend>
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer rounded-md p-1">
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="sr-only"
              />
              <Star
                aria-hidden="true"
                className={`size-6 ${value <= rating ? "fill-current text-warn-500" : "text-ink-400"}`}
              />
              <span className="sr-only">{value} star{value === 1 ? "" : "s"}</span>
            </label>
          ))}
        </fieldset>

        <button
          type="submit"
          disabled={pending}
          className={`rounded-btn bg-brand-600 px-4 py-2.5 text-body-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50 ${focusClasses}`}
        >
          {pending ? "Sending…" : "Send review"}
        </button>
      </form>

      {state.status === "error" && state.message && (
        <p role="alert" className="text-caption font-semibold text-danger-600">
          {state.message}
        </p>
      )}
    </section>
  );
}
