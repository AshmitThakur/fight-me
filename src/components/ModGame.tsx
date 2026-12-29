"use client";

import { useEffect, useRef, useState } from "react";
import { EndScreen } from "./EndScreen";
import { GameTop } from "./GameTop";
import { Photo } from "./Photo";
import { isShiftOver, lengthOf, LIVES, modVerdict, remove, startShift, step, survived, type How, type Shift, type Slot } from "@/lib/mod";
import { useFocusTop } from "@/lib/use-focus";
import { happened } from "@/lib/use-progress";

const LOOK: Record<How, string> = { deleted: "bg-yeah text-ink", posted: "bg-ink text-white shake outline-2 outline-nah", wrong: "bg-nah text-ink shake", fair: "bg-meh text-ink" };
const SAYS: Record<How, string> = { deleted: "Deleted", posted: "Too late. 4,812 likes.", wrong: "That one was fair!", fair: "Fair. It stays." };
const TICK = 50; // the screen follows the game twenty times a second. The bars are drawn by the browser, so they are smooth anyway.

/** Comments pour into four places. Tap the bad ones before their bar is empty, and keep your hands off the fair ones. */
export function ModGame({ day }: { day: number }) {
  const [shift, setShift] = useState<Shift | null>(null);
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const now = useRef<Shift | null>(null); // the loop and the taps both change it, so neither may work with an old copy
  const board = useRef<HTMLDivElement>(null);
  const { top, go } = useFocusTop();
  const over = shift !== null && isShiftOver(shift);
  const runs = shift !== null && !over && !paused;

  function put(next: Shift) {
    const before = now.current;
    if (next === before) return;
    now.current = next;
    setShift(next);
    if (before && !isShiftOver(before) && isShiftOver(next)) happened({ type: "mod", points: next.points, survived: survived(next), perfect: survived(next) && !next.mistakes.length });
  }
  function begin(slow: number) {
    go(() => {
      now.current = null;
      setPaused(false);
      put(startShift(day + round * 11, slow));
      setRound(round + 1);
    });
    if (innerHeight < 500) setTimeout(() => board.current?.scrollIntoView({ block: "start" }), 60); // a phone held sideways has no room for the header
  }

  useEffect(() => {
    if (!runs) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const t = performance.now();
      put(step(now.current!, t - last));
      last = t;
    }, TICK);
    const away = () => document.hidden && setPaused(true);
    const key = (e: KeyboardEvent) => {
      const slot = now.current?.slots[Number(e.key) - 1];
      if (slot) put(remove(now.current!, slot.id));
    };
    document.addEventListener("visibilitychange", away);
    addEventListener("keydown", key);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", away);
      removeEventListener("keydown", key);
    };
  }, [runs]);

  if (!shift) {
    return (
      <>
        <GameTop game="mod" />
        <div className="wrap grid grid-cols-1 items-center gap-x-14 gap-y-8 pb-14 pt-6 sm:pt-10 wide:grid-cols-2">
          <div>
            <h1 ref={top} tabIndex={-1} className="display text-[clamp(2.6rem,6.4vw,5.4rem)]">Mod for a minute</h1>
            <p className="mt-4 max-w-xl text-xl">You run the comments. Tap the ones that argue badly before their time runs out. Leave the fair ones, even if you hate them.</p>
            <p className="mt-3 max-w-xl text-lg text-muted">Three mistakes and you&apos;re fired. It&apos;s unpaid, so it isn&apos;t much of a threat.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" className="pill pill-solid min-h-14 px-8 text-lg" onClick={() => begin(1)}>Open the comments</button>
              <button type="button" className="pill min-h-14 px-6 text-lg" onClick={() => begin(2)}>Slower, please</button>
            </div>
          </div>
          <Photo id="clerks" className="aspect-[4/3] w-full" />
        </div>
      </>
    );
  }

  if (over) {
    const missed = [...new Map(shift.mistakes.map((m) => [m.comment.text, m])).values()];
    return (
      <EndScreen game="mod" top={top} headline={survived(shift) ? `${shift.points} points` : "You're fired"} verdict={modVerdict(shift)} again={() => begin(shift.slow)} brag={survived(shift) ? `I survived a minute as a mod with ${shift.points} points. The comments did not.` : `I lasted ${Math.round(shift.clock / 1000)} seconds as a mod. Your turn to suffer.`} path="/mod">
        {missed.length > 0 && (
          <section className="mb-14 max-w-3xl">
            <h2 className="display mb-4 text-[clamp(1.5rem,3vw,2.2rem)]">What got you</h2>
            <ul>
              {missed.map(({ comment, topic, how }) => (
                <li key={comment.text} className="border-t border-line py-4 text-lg leading-snug">
                  <span className="block text-base text-muted">{topic}</span>
                  <strong>{comment.text}</strong>
                  <span className="block">{how === "posted" ? `Bad argument: ${comment.trick!.toLowerCase()}. You let it through.` : "That was fair. A reason or an honest opinion isn't a trick."}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </EndScreen>
    );
  }

  return (
    <>
      <GameTop game="mod" />
      <div ref={board} className="wrap pb-14 pt-3 sm:pt-6 [@media(height<=31rem)]:pt-3">
        <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-meh/50"><div className="drain size-full rounded-full bg-yeah" style={{ animationDuration: `${lengthOf(shift)}ms`, animationPlayState: paused ? "paused" : "running" }} /></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-lg font-semibold">
          <p><span className="sr-only">{shift.lives} of {LIVES} lives left</span>{Array.from({ length: LIVES }, (_, i) => <span key={i} aria-hidden="true" className={`mr-1.5 inline-block size-5 rounded-full align-[-3px] transition-colors ${i < shift.lives ? "bg-yeah" : "border-2 border-muted"}`} />)}</p>
          {shift.streak >= 3 && <p key={shift.streak} className="stamp">{shift.streak} in a row</p>}
          <p className="tabular-nums">{shift.points} points</p>
          <button type="button" className="pill" onClick={() => setPaused(!paused)}>{paused ? "Carry on" : "Pause"}</button>
        </div>
        <h1 ref={top} tabIndex={-1} key={shift.leg} aria-live="polite" className="display page-in mt-5 text-[clamp(1.5rem,3.6vw,2.9rem)] sm:min-h-[1.1em]">{shift.threads[shift.leg].topic}</h1>
        <ul className={`mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 ${paused ? "opacity-30" : ""}`}>
          {shift.slots.map((slot, i) => (
            <li key={i} className="h-[6.6rem] rounded-2xl border-2 border-dashed border-line sm:h-36 [@media(height<=31rem)]:h-[4.7rem]">
              {slot && <Card key={slot.id} slot={slot} place={i + 1} paused={paused} tap={() => !paused && put(remove(now.current!, slot.id))} />}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-muted max-sm:hidden">You can also press 1, 2, 3 or 4.</p>
      </div>
    </>
  );
}

function Card({ slot, place, paused, tap }: { slot: Slot; place: number; paused: boolean; tap: () => void }) {
  const how = slot.done?.how;
  return (
    // A finger that is already down counts. Waiting for it to lift costs a tenth of a second, and that's a life here.
    <button type="button" aria-label={how ? undefined : `Delete: ${slot.comment.text}`} onPointerDown={(e) => { if (e.button === 0) tap(); }} onClick={tap} className={`chat-in relative -m-0.5 flex h-[calc(100%+4px)] w-[calc(100%+4px)] touch-manipulation cursor-pointer select-none flex-col justify-center overflow-hidden rounded-2xl px-5 text-left ${how ? LOOK[how] : "bg-raised"}`}>
      {how ? (
        <>
          <span className="display block text-[clamp(1.3rem,2.4vw,1.8rem)]">{SAYS[how]}</span>
          {slot.comment.trick && <span className="mt-0.5 block text-lg leading-snug">{slot.comment.trick}</span>}
        </>
      ) : (
        <>
          <span className="block pr-5 text-lg font-medium leading-snug sm:text-xl">{slot.comment.text}</span>
          <span aria-hidden="true" className="absolute right-3 top-2 text-sm text-muted max-sm:hidden">{place}</span>
          <span aria-hidden="true" className="drain absolute inset-x-0 bottom-0 h-1.5 bg-nah" style={{ animationDuration: `${slot.life}ms`, animationPlayState: paused ? "paused" : "running" }} />
        </>
      )}
    </button>
  );
}
