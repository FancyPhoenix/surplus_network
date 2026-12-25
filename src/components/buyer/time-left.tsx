"use client";

import { useSyncExternalStore } from "react";

/** Whole minutes from now until an ISO timestamp. */
function minutesUntil(iso: string) {
  return Math.floor((new Date(iso).getTime() - Date.now()) / 60_000);
}

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 15_000);
  return () => clearInterval(id);
}

/** Amber "1 h 12 min left" pill. Renders nothing on the server or once the time has passed. */
export function TimeLeft({ until }: { until: string }) {
  const minutes = useSyncExternalStore(
    subscribe,
    () => minutesUntil(until),
    () => null,
  );

  if (minutes === null || minutes <= 0) return null;

  const label =
    minutes >= 60
      ? `${Math.floor(minutes / 60)} h ${minutes % 60} min left`
      : `${minutes} min left`;

  return (
    <span className="shrink-0 rounded-full bg-warn-100 px-2.5 py-1 text-caption font-bold text-warn-700">
      {label}
    </span>
  );
}
