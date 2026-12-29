"use client";

import Link from "next/link";
import { dayNumber } from "@/lib/day";
import { QUEST_XP, questCount, questsFor } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";

export function Quests() {
  const progress = useProgress();
  if (!progress) return <div className="h-[13.5rem]" />; // today's quests depend on the player's clock, so the server leaves a gap
  const day = dayNumber();
  return (
    <ul>
      {questsFor(day).map((quest) => {
        const count = questCount(progress, quest, day);
        const done = count >= quest.goal;
        return (
          <li key={quest.id} className="border-t border-current/20">
            <Link href={quest.href} className="group flex min-h-[4.4rem] items-center gap-4 py-2 text-lg">
              <span aria-hidden="true" className={`flex h-10 w-14 shrink-0 items-center justify-center rounded-full border-2 border-current font-semibold ${done ? "bg-yeah text-ink" : ""}`}>
                {done ? "✓" : `${count}/${quest.goal}`}
              </span>
              <span className="flex-1 decoration-2 underline-offset-4 group-hover:underline">
                {quest.text}
                <span className="sr-only">{done ? ", done" : `, ${count} of ${quest.goal}`}</span>
              </span>
              <span className="shrink-0 text-base">{done ? "Done" : `+${QUEST_XP} XP`}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
