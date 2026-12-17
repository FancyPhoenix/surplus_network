"use client";

import { useSyncExternalStore } from "react";

/** Minutes from now until a time like "7:00 PM" today, in the viewer's time zone. */
function minutesUntil(time: string) {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time);
  if (!match) return null;

  const target = new Date();
  const hours = (Number(match[1]) % 12) + (match[3] === "PM" ? 12 : 0);
  target.setHours(hours, Number(match[2]), 0, 0);
  return Math.floor((target.getTime() - Date.now()) / 60_000);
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
