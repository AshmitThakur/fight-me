"use client";

import { useEffect, useRef } from "react";
import { Emblem } from "./Emblem";
import { levelOf, LEVELS } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";

/** All ten leagues in a row. It opens at the one you are in. */
export function LeagueLadder() {
  const now = levelOf(useProgress()?.xp ?? 0).number;
  const here = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const row = here.current?.parentElement;
    if (row && here.current) row.scrollLeft = here.current.offsetLeft - row.offsetLeft - row.clientWidth / 2 + here.current.clientWidth / 2;
  }, [now]);
  return (
    <ol tabIndex={0} aria-label="The ten leagues" className="relative flex overflow-x-auto pb-4">
      {LEVELS.map(([name, from], i) => {
        const number = i + 1;
        return (
          <li key={name} ref={number === now ? here : undefined} aria-current={number === now ? "step" : undefined} className={`flex w-40 shrink-0 flex-col items-center px-2 py-5 text-center ${number === now ? "bg-raised" : ""}`}>
            <Emblem league={number} locked={number > now} className="h-28" />
            <strong className="display mt-2 text-lg">{name}</strong>
            <span className="mt-0.5 text-muted">{number === now ? "You are here" : number < now ? "Done" : `${from.toLocaleString("en-IN")} XP`}</span>
          </li>
        );
      })}
    </ol>
  );
}
