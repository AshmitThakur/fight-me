"use client";

import Link from "next/link";
import { Emblem } from "./Emblem";
import { Stretch } from "./Stretch";
import { levelOf, LEVELS } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";

/** The small one in the header. It only appears once you have points, because before that it means nothing. */
export function LevelChip() {
  const progress = useProgress();
  if (!progress?.xp) return null;
  const level = levelOf(progress.xp);
  return (
    <Link href="/me" className={`pill relative min-w-0 max-w-[12.5rem] gap-1.5 overflow-hidden py-0 pl-1.5 text-[15px]`}>
      <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-yeah/35" style={{ width: `${level.share * 100}%` }} />
      <Emblem league={level.number} className="relative h-9 shrink-0" />
      <span className="relative truncate max-sm:sr-only"><span className="sr-only">Your league: </span>{level.name}</span>
      <span className="relative whitespace-nowrap sm:sr-only max-[379px]:sr-only">{progress.xp.toLocaleString("en")} XP</span>
    </Link>
  );
}

/** The big one. Like every number here it is made of letters: the pink word is what you have, the grey one is what's left. */
export function LevelBar() {
  const progress = useProgress();
  const xp = progress?.xp ?? 0;
  const level = levelOf(xp);
  const done = Math.max(12, Math.min(88, level.share * 100)); // both words need room to be read
  return (
    <div className="flex items-center gap-4">
      <Emblem league={level.number} className="w-[clamp(4.5rem,11vw,7.5rem)] shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="mb-2">
          <span className="block text-muted">League {level.number} of {LEVELS.length}</span>
          <strong className="display block text-[clamp(1.5rem,3vw,2.2rem)]">{level.name}</strong>
        </p>
        <div role="img" aria-label={`${xp} XP`} className="flex h-12">
          {level.next ? (
            <>
              <div className="stretchy overflow-hidden bg-yeah p-[0.9%]" style={{ width: `${done}%` }}><Stretch word="XP" widthToHeight={done / 9} /></div>
              <div className="stretchy overflow-hidden bg-meh p-[0.9%]" style={{ width: `${100 - done}%` }}><Stretch word="LEFT" widthToHeight={(100 - done) / 9} /></div>
            </>
          ) : (
            <div className="w-full bg-yeah p-[0.9%]"><Stretch word="LEGEND" widthToHeight={11} /></div>
          )}
        </div>
        <p className="mt-1.5 text-muted">{level.next ? `${level.left} XP to ${level.next}` : "There is nothing left to win"}</p>
      </div>
      {level.next && <Emblem league={level.number + 1} locked className="w-[clamp(3rem,7vw,5rem)] shrink-0 max-sm:hidden" />}
    </div>
  );
}
