"use client";

import { setMoving, useMoving } from "@/lib/use-moving";

/** Pauses everything that moves by itself, on every page, and remembers it on this device. */
export function MotionSwitch({ className = "", words }: { className?: string; words?: boolean }) {
  const moving = useMoving();
  if (words) return <button type="button" className="link cursor-pointer py-1" onClick={() => setMoving(!moving)}>{moving ? "Pause everything that moves" : "Let things move again"}</button>;
  return (
    <button type="button" aria-label={moving ? "Pause everything that moves" : "Let things move again"} onClick={() => setMoving(!moving)} className={`flex size-11 shrink-0 cursor-pointer items-center justify-center ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="currentColor">{moving ? <path d="M6 5 H10 V19 H6 Z M14 5 H18 V19 H14 Z" /> : <path d="M7 4 L20 12 L7 20 Z" />}</svg>
    </button>
  );
}
