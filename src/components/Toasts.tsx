"use client";

import { useEffect } from "react";
import { Emblem } from "./Emblem";
import { Photo } from "./Photo";
import { LEVELS } from "@/lib/progress";
import { dismiss, useNotes } from "@/lib/use-progress";

const COLOURS = { xp: "bg-raised text-text border border-line", quest: "bg-nah text-ink", level: "bg-yeah text-ink", badge: "bg-yeah text-ink" };

function Toast({ id, kind, title, text, photo, quiet }: ReturnType<typeof useNotes>[number] & { quiet: boolean }) {
  useEffect(() => {
    const timer = setTimeout(() => dismiss(id), kind === "xp" ? 2200 : 4500);
    return () => clearTimeout(timer);
  }, [id, kind]);
  return (
    <li className={`toast ${quiet ? "sr-only" : "flex"} items-center gap-3 rounded-full px-5 py-2.5 shadow-[0_6px_24px_#0004] ${COLOURS[kind]}`}>
      {photo && <Photo id={photo} decorative sizes="3rem" className="-my-1 -ml-3 size-12 shrink-0 rounded-full" />}
      <span className="leading-tight">
        {text && kind !== "xp" && <span className="block text-sm">{text}</span>}
        <strong className={kind === "xp" ? "" : "display text-xl"}>{title}</strong>
        {text && kind === "xp" && <span> {text}</span>}
      </span>
    </li>
  );
}

const PIECES = Array.from({ length: 26 }, (_, i) => i);

/** Small words fall from the top, because this site has no other kind of confetti. */
function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {PIECES.map((i) => (
        <span
          key={i}
          className={`confetti display absolute top-0 rounded px-1.5 text-ink ${["bg-yeah", "bg-nah", "bg-[#cfc8da]"][i % 3]}`}
          style={{ left: `${(i * 37) % 100}%`, fontSize: 12 + ((i * 5) % 16), animationDelay: `${(i % 9) * 70}ms`, animationDuration: `${1500 + ((i * 131) % 1100)}ms`, "--turn": `${((i * 97) % 540) - 270}deg` } as React.CSSProperties}
        >
          {["YEAH", "NAH", "MEH"][i % 3]}
        </span>
      ))}
    </div>
  );
}

export function Toasts() {
  const notes = useNotes();
  const promotion = notes.findLast((n) => n.kind === "level");
  const party = notes.findLast((n) => n.kind === "level" || n.kind === "badge");
  return (
    <>
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-auto">
        <ul className="flex flex-col items-center gap-2 sm:items-end">{notes.map((n) => <Toast key={n.id} {...n} quiet={n.kind === "level"} />)}</ul>
      </div>
      {promotion && (
        <div key={promotion.id} aria-hidden="true" className="promotion pointer-events-none fixed inset-0 z-40 m-auto flex size-fit flex-col items-center rounded-[2rem] bg-ink px-10 pb-8 pt-6 text-center text-white">
          <Emblem league={LEVELS.findIndex(([name]) => name === promotion.title) + 1} className="h-52" />
          <span className="mt-2 text-lg">You made it to the next league</span>
          <span className="display text-4xl">{promotion.title}</span>
        </div>
      )}
      {party && <Confetti key={`party${party.id}`} />}
    </>
  );
}
