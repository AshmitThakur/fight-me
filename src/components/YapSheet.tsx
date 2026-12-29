"use client";

import { useState } from "react";
import { LevelBar } from "./LevelBar";
import { LeagueLadder } from "./LeagueLadder";
import { Photo } from "./Photo";
import { Quests } from "./Quests";
import { ShareButton } from "./ShareButton";
import { BADGES, levelOf } from "@/lib/progress";
import { startAgain, useProgress } from "@/lib/use-progress";

export function YapSheet() {
  const progress = useProgress();
  const [sure, setSure] = useState(false);
  const won = new Set(progress?.badges);
  const level = levelOf(progress?.xp ?? 0);
  const streak = progress?.streak ?? 0;

  return (
    <div className="wrap pb-20 pt-6 sm:pt-12">
      <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">The trophy shelf</h1>
      <p className="mb-9 mt-3 text-xl text-muted">{progress?.xp ?? 0} XP, {won.size} of {BADGES.length} badges, {streak} {streak === 1 ? "day" : "days"} in a row</p>
      <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
        <LevelBar />
        <div>
          <h2 className="display mb-3 text-[clamp(1.5rem,3vw,2.2rem)]">Today&apos;s quests</h2>
          <Quests />
        </div>
      </div>

      <h2 className="display mb-4 mt-14 text-[clamp(1.9rem,3.6vw,2.8rem)]">The leagues</h2>
      <LeagueLadder />

      <h2 className="display mb-6 mt-14 text-[clamp(1.9rem,3.6vw,2.8rem)]">Badges</h2>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {BADGES.map((b) => (
          <li key={b.id} className={`flex flex-col items-center gap-2 rounded-2xl p-4 text-center ${won.has(b.id) ? "bg-yeah text-ink" : "bg-raised"}`}>
            <Photo id={b.photo} decorative sizes="7rem" className={`size-28 rounded-full border-4 ${won.has(b.id) ? "border-ink" : "border-line opacity-45 grayscale"}`} />
            <strong className="display text-xl">{b.name}</strong>
            <span className={`text-[15px] leading-snug ${won.has(b.id) ? "" : "text-muted"}`}>{b.how}</span>
            <span className="sr-only">{won.has(b.id) ? "You have it" : "You don't have it yet"}</span>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-wrap items-center gap-3">
        <ShareButton label="Show off" text={`I'm a "${level.name}" with ${won.size} badges.`} path="/play" />
        {sure ? (
          <>
            <button type="button" className="pill pill-solid text-lg" onClick={() => { startAgain(); setSure(false); }}>Yes, delete my points</button>
            <button type="button" className="pill text-lg" onClick={() => setSure(false)}>Keep them</button>
          </>
        ) : (
          <button type="button" className="pill text-lg" onClick={() => setSure(true)}>Start again from zero</button>
        )}
      </div>
      <p className="mt-6 max-w-2xl text-muted">Your points are saved in this browser and nowhere else, so nobody else can see them, including us. We remember which debates you opened, but never which side you picked.</p>
    </div>
  );
}
