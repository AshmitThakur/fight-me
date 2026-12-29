"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { PickASide } from "./PickASide";
import { ShareButton } from "./ShareButton";
import { dailyFive, ROUND, verdict, withMost, type Answer } from "@/lib/daily";

/**
 * The home page: five arguments, one at a time, and then how normal you are.
 * The answers live here and nowhere else, so they are gone when you leave.
 */
export function DailyFive({ day }: { day: number }) {
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const five = dailyFive(day, round);

  function go(to: number, inRound = round) {
    setAt(to);
    if (inRound !== round) {
      setRound(inRound);
      setAnswers([]);
    }
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true }); // so the keyboard and screen readers start at the new claim
      window.scrollTo({ top: 0 });
    });
  }

  if (at === ROUND) {
    const crowd = answers.filter(withMost).length;
    const minds = answers.filter((a) => a.changed).length;
    return (
      <div ref={top} tabIndex={-1} className="wrap grid grid-cols-1 items-start gap-x-16 gap-y-9 pb-12 pt-6 sm:pt-12 lg:grid-cols-[6fr_5fr]">
        <div>
          <h1 className="display text-[clamp(2.4rem,6vw,5rem)]">You were with most people {crowd === 1 ? "once" : `${crowd} times`} out of {ROUND}</h1>
          <p className="mt-4 text-xl">{verdict(crowd)}</p>
          {minds > 0 && <p className="mt-2 text-xl">You changed your mind {minds === 1 ? "once" : `${minds} times`}. That&apos;s rarer than being right.</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="pill pill-solid min-h-14 px-7 text-lg" onClick={() => go(0, round + 1)}>Five more</button>
            <ShareButton label="Send it to a friend" text={`I was with most people on ${crowd} of ${ROUND} arguments. How normal are you?`} path="/" />
            <Link href="/fight" className="pill min-h-14 px-6 text-lg">Argue with a duck</Link>
          </div>
        </div>
        <ul aria-label="Your answers">
          {answers.map(({ debate, side }) => (
            <li key={debate.slug} className="flex items-center gap-4 border-t border-line py-3.5">
              <span className={`display w-20 shrink-0 py-1.5 text-center text-xl text-ink ${side === "yeah" ? "bg-yeah" : "bg-nah"}`}>{side.toUpperCase()}</span>
              <span className="min-w-0 flex-1 text-lg font-semibold leading-snug">{debate.claim}</span>
              <span className="shrink-0 tabular-nums text-muted">{debate[side]}% with you</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const debate = five[at];
  return (
    <div ref={top} tabIndex={-1} key={`${round}-${at}`}>
      <PickASide
        debate={debate}
        heading="h2"
        onAnswer={(side, changed) => setAnswers([...answers.slice(0, at), { debate, side, changed }])}
        next={<button type="button" className="pill pill-solid min-h-14 px-7 text-lg" onClick={() => go(at + 1)}>{at === ROUND - 1 ? "How normal am I?" : "Next argument"}</button>}
        top={
          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 sm:mb-7">
            <h1 className="text-lg sm:text-xl"><strong>Pick a side, then meet the other one.</strong> <span className="text-muted">Five quick arguments a day.</span></h1>
            <p className="flex items-center gap-2.5 text-muted">
              <span className="flex gap-1.5" aria-hidden="true">{five.map((d, i) => <span key={d.slug} className={`h-2.5 rounded-full ${i === at ? "w-7 bg-text" : i < at ? "w-2.5 bg-text" : "w-2.5 bg-meh"}`} />)}</span>
              <span className="tabular-nums">{at + 1} of {ROUND}</span>
            </p>
          </div>
        }
      />
    </div>
  );
}
