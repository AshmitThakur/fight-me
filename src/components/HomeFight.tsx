"use client";

import Link from "next/link";
import { useState } from "react";
import { challengePath, OPPONENTS } from "@/lib/fight";
import { useProgress } from "@/lib/use-progress";
import { FightRing } from "./FightRing";
import { ShareButton } from "./ShareButton";

/** The first thing you see: a fight that has already started. It's the next animal you haven't beaten, so it changes when you do. */
export function HomeFight({ seed }: { seed: number }) {
  const beaten = useProgress()?.best.fight ?? 0;
  const [now, setNow] = useState<{ at: number; go: number } | null>(null); // fixed once you have pressed something
  const at = now?.at ?? Math.min(beaten, OPPONENTS.length - 1);
  const o = OPPONENTS[at];
  const nextUp = OPPONENTS[at + 1];
  return (
    <div onClickCapture={() => now === null && setNow({ at, go: 0 })}>
      <FightRing
        key={`${o.id}${now?.go ?? 0}`}
        opponent={o}
        level={at + 1}
        seed={seed + (now?.go ?? 0)}
        title={<h1 className="display text-[clamp(2.1rem,4.6vw,4.2rem)]">Out-argue {o.name}</h1>}
        end={(won, share) => (
          <>
            <h2 className="display text-[clamp(2.4rem,5.4vw,4.8rem)]">{won ? "You won" : "You lost"}</h2>
            <p className="mt-3 text-xl">{won ? o.win : o.lose}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {won && nextUp ? (
                <button type="button" autoFocus className="pill pill-solid min-h-14 px-7 text-lg" onClick={() => setNow({ at: at + 1, go: 0 })}>Next: {nextUp.name}</button>
              ) : (
                <button type="button" autoFocus className="pill pill-solid min-h-14 px-7 text-lg" onClick={() => setNow({ at, go: (now?.go ?? 0) + 1 })}>{won ? "Again" : "I want a rematch"}</button>
              )}
              {won && <ShareButton label="Dare a friend" text={`I beat ${o.name} in an argument with ${share}%. Bet you can't.`} path={challengePath(o, share)} />}
              <Link href="/fight" className="pill text-lg">All eight opponents</Link>
            </div>
          </>
        )}
      />
    </div>
  );
}
