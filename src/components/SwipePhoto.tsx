"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { PhotoId } from "@/lib/photos";
import { Photo } from "./Photo";

const FAR_ENOUGH = 90; // pixels

/** A photo you can throw to one side to answer: left for the pink word, right for the yellow one. The buttons do the same. */
export function SwipePhoto({ photo, words, locked, stamp, wrong, onSwipe, className = "", children }: { photo: PhotoId; words: [left: string, right: string]; locked: boolean; stamp?: ReactNode; wrong?: boolean; onSwipe: (side: "left" | "right") => void; className?: string; children?: ReactNode }) {
  const [x, setX] = useState(0);
  const from = useRef<number | null>(null);

  function down(e: PointerEvent<HTMLDivElement>) {
    if (locked) return;
    from.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  const move = (e: PointerEvent) => from.current !== null && setX(e.clientX - from.current);
  function up() {
    if (from.current === null) return;
    from.current = null;
    if (Math.abs(x) > FAR_ENOUGH) onSwipe(x < 0 ? "left" : "right");
    setX(0);
  }
  function cancel() {
    from.current = null;
    setX(0);
  }

  return (
    <div
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={cancel}
      className={`relative touch-pan-y select-none overflow-hidden ${locked ? "" : "cursor-grab active:cursor-grabbing"} ${x === 0 ? "transition-transform duration-300" : ""} ${wrong ? "shake" : ""} ${className}`}
      style={x ? { transform: `translateX(${x}px) rotate(${x / 26}deg)` } : undefined}
    >
      <Photo id={photo} eager sizes="(min-width: 768px) 42vw, 100vw" className="pointer-events-none size-full" />
      {([[-1, words[0], "right-5 rotate-12 bg-yeah"], [1, words[1], "left-5 -rotate-12 bg-nah"]] as const).map(([side, word, look]) => (
        <span key={word} aria-hidden="true" className={`display absolute top-5 px-4 py-1 text-4xl text-ink ${look}`} style={{ opacity: Math.max(0, Math.min(1, (x * side) / FAR_ENOUGH)) }}>{word}</span>
      ))}
      {stamp}
      {children}
    </div>
  );
}
