"use client";

import { useEffect, useRef } from "react";
import { useMoving } from "@/lib/use-moving";

/** A number that runs up to its value. The real value is in the page from the start, for screen readers and for tests. */
export function CountUp({ to, after = "" }: { to: number; after?: string }) {
  const shown = useRef<HTMLSpanElement>(null);
  const moving = useMoving();
  useEffect(() => {
    if (!moving) return;
    const started = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - started) / 700);
      if (shown.current) shown.current.textContent = `${Math.round(to * (1 - (1 - t) ** 3))}${after}`;
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to, after, moving]);
  return <><span className="sr-only">{to}{after}</span><span ref={shown} aria-hidden="true" className="tabular-nums">{to}{after}</span></>;
}
