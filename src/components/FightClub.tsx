"use client";

import { useState } from "react";
import { challengePath, isOpen, OPPONENTS, type Challenge } from "@/lib/fight";
import { useFocusTop } from "@/lib/use-focus";
import { useProgress } from "@/lib/use-progress";
import { EndScreen } from "./EndScreen";
import { FightRing } from "./FightRing";
import { GameTop } from "./GameTop";
import { Photo } from "./Photo";

/** Eight opponents in a row. Beat one and the next one opens. A link from a friend starts straight in one fight. */
export function FightClub({ day, challenge }: { day: number; challenge?: Challenge | null }) {
  const beaten = useProgress()?.best.fight ?? 0;
  const [on, setOn] = useState<{ at: number; go: number } | null>(challenge ? { at: challenge.at, go: 0 } : null);
  const [result, setResult] = useState<{ won: boolean; share: number } | null>(null);
  const { top, go } = useFocusTop();
  const start = (at: number) => go(() => { setResult(null); setOn({ at, go: (on?.go ?? 0) + 1 }); });

  if (!on) {
    return (
      <>
        <GameTop game="fight" />
        <div className="wrap pb-14 pt-6 sm:pt-10">
          <h1 ref={top} tabIndex={-1} className="display text-[clamp(2.6rem,7vw,6rem)]">Pick a fight</h1>
          <p className="mt-4 max-w-2xl text-xl text-muted">Every one of them argues like somebody you know. See through the trick, pick the right comeback, and push them off the screen.</p>
          <ol className="mt-9 grid grid-cols-1 gap-x-4 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {OPPONENTS.map((o, i) => {
              const open = isOpen(i, beaten);
              return (
                <li key={o.id}>
                  <button type="button" disabled={!open} onClick={() => start(i)} className="group block w-full cursor-pointer text-left disabled:cursor-not-allowed">
                    <span className="relative block overflow-hidden bg-ink">
                      <Photo id={o.photo} decorative sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className={`aspect-[4/3] w-full transition duration-500 ${open ? "group-hover:scale-[1.06]" : "opacity-60 brightness-50 grayscale"}`} />
                      {i < beaten && <span className="display absolute left-3 top-3 -rotate-6 bg-yeah px-3 py-1 text-xl text-ink">Beaten</span>}
                      {!open && <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute inset-0 m-auto size-12 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 11 H18 V20 H6 Z M8.5 11 V8 A3.5 3.5 0 0 1 15.5 8 V11" /></svg>}
                    </span>
                    <span className="display mt-3 block text-2xl underline-offset-4 group-enabled:group-hover:underline first-letter:uppercase">{o.name}</span>
                    <span className="mt-1 block text-lg leading-snug text-muted">{open ? o.line : `Beat ${OPPONENTS[i - 1].name} first.`}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </>
    );
  }

  const o = OPPONENTS[on.at];
  const nextUp = OPPONENTS[on.at + 1];
  const dare = challenge?.at === on.at ? challenge.beat : null;
  if (result !== null) {
    const { won, share } = result;
    const forward = won && dare === null && nextUp;
    const verdict = won && dare !== null ? (share > dare ? `${share}% against ${dare}%. Send this to your friend, slowly.` : share === dare ? `${share}% each. You'll have to settle this in person.` : `You won with ${share}%, but your friend had ${dare}%. They're going to be unbearable.`) : won ? o.win : o.lose;
    return (
      <EndScreen
        game="fight"
        top={top}
        headline={won ? "You won" : "You lost"}
        verdict={verdict}
        again={() => start(forward ? on.at + 1 : on.at)}
        againLabel={forward ? `Next: ${nextUp.name}` : won ? "Again" : "I want a rematch"}
        brag={won ? `I beat ${o.name} in an argument with ${share}%. Bet you can't.` : `I just lost an argument to ${o.name}. Please do better than me.`}
        path={won ? challengePath(o, share) : "/fight"}
        bragLabel={won ? "Dare a friend" : undefined}
      >
        <button type="button" className="pill mb-12 text-lg" onClick={() => go(() => { setOn(null); setResult(null); })}>All eight opponents</button>
      </EndScreen>
    );
  }
  return (
    <>
      <GameTop game="fight" />
      <div className="pt-4">
        <FightRing
          key={`${on.at}-${on.go}`}
          opponent={o}
          level={on.at + 1}
          seed={day + on.go * 13}
          title={<>{dare !== null && <p className="mb-2 w-fit rounded-full bg-nah px-4 py-1 font-semibold text-ink">Your friend got {dare}%</p>}<h1 ref={top} tabIndex={-1} className="display text-[clamp(2rem,4.2vw,3.8rem)]">Out-argue {o.name}</h1></>}
          end={(won, share) => (
            <>
              <h2 className="display text-[clamp(2.4rem,5.4vw,4.8rem)]">{won ? "Knockout" : "Ouch"}</h2>
              <button type="button" autoFocus className="pill pill-solid mt-5 min-h-14 px-8 text-lg" onClick={() => go(() => setResult({ won, share }))}>What now?</button>
            </>
          )}
        />
      </div>
    </>
  );
}
