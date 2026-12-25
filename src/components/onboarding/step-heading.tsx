"use client";

import { useEffect, useRef } from "react";

/** Moves focus to each new step's title, so screen readers announce it. */
export function StepHeading({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <h1 ref={ref} tabIndex={-1} className="text-h1-mobile text-ink-900 outline-none lg:text-h1">
      {children}
    </h1>
  );
}
