"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { EndScreen } from "./EndScreen";
import { GameTop } from "./GameTop";
import { Stretch } from "./Stretch";
import { Verdict } from "./Verdict";
import { Numbers, YeahNah } from "./YeahNah";
import { mehOf, pollLine } from "@/lib/debates";
import { happened } from "@/lib/use-progress";
import { average, dealPolls, missedBy, reaction, ROUND_SIZE, squares, verdict } from "@/lib/guess";

const KEYS: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10, Home: -100, End: 100 };
const inside = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

/** Drag the word YEAH to the size you think it has, then see what the poll says. */
export function GuessGame({ day, dayLabel }: { day: number; dayLabel: string }) {
  const [round, setRound] = useState(0);
  const [guesses, setGuesses] = useState<number[]>([]); // the ones locked in
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState(50);
  const top = useRef<HTMLHeadingElement>(null);

  // After "Lock it in" the whole answer should be on the screen: from the top if it fits, or else down to the button.
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!guesses.length) return;
    window.scrollTo({ top: 0 });
    result.current?.scrollIntoView({ block: "nearest" });
  }, [guesses.length]);

  const polls = dealPolls(day, round);
  const misses = guesses.map((g, i) => missedBy(g, polls[i]));

  /** Moves to a new screen and tells screen readers about it, since the button that was pressed is gone. */
  function go(to: () => void) {
    to();
    setGuess(50);
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    });
  }

  if (index === ROUND_SIZE) {
    const off = average(misses);
    return (
      <EndScreen
        game="guess"
        top={top}
        headline={off === 0 ? "Not one off" : `${off} ${off === 1 ? "point" : "points"} off`}
        verdict={verdict(off)}
        again={() => go(() => { setRound(round + 1); setIndex(0); setGuesses([]); })}
        againLabel="Play five more"
        brag={`Guess the public${round === 0 ? `, ${dayLabel}` : ""}: ${off} off on average ${squares(misses)}`}
        path="/guess"
      >
        <h2 className="display mb-3 text-[clamp(1.5rem,3vw,2.2rem)]">You against the polls</h2>
        <ul className="mb-14">
          {polls.map((d, i) => (
            <li key={d.slug} className="grid items-center gap-x-14 gap-y-4 border-t border-line py-6 lg:grid-cols-[5fr_7fr]">
              <span>
                <Link href={`/debate/${d.slug}`} className="display block text-2xl decoration-2 underline-offset-[0.18em] hover:underline">{d.claim}</Link>
                <span className="mt-1 block text-muted">You said {guesses[i]}%, so {misses[i]} off.</span>
              </span>
              <span className="block">
                <YeahNah yeah={d.yeah} meh={mehOf(d)} nah={d.nah} shape={9.5} className="mb-1.5 h-14" />
                <Numbers yeah={d.yeah} meh={mehOf(d)} nah={d.nah} />
              </span>
            </li>
          ))}
        </ul>
      </EndScreen>
    );
  }

  const debate = polls[index];
  const locked = guesses.length > index;
  const off = missedBy(guess, debate);
  const meh = mehOf(debate);

  function drag(e: PointerEvent<HTMLDivElement>) {
    if (locked || (e.type === "pointermove" && !e.currentTarget.hasPointerCapture(e.pointerId))) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId); // so the finger can leave the bar
    const box = e.currentTarget.getBoundingClientRect();
    setGuess(inside(((e.clientX - box.left) / box.width) * 100));
  }
  function press(e: KeyboardEvent) {
    if (locked || !(e.key in KEYS)) return;
    e.preventDefault(); // or Page Up would also scroll
    setGuess(inside(guess + KEYS[e.key]));
  }

  function lock() {
    const all = [...guesses, guess];
    setGuesses(all);
    if (all.length === ROUND_SIZE) happened({ type: "guess", off: average(all.map((g, i) => missedBy(g, polls[i]))) });
  }

  const part = (word: string, share: number, colour: string) => (
    <div className={`${locked ? "stretchy" : ""} h-full min-w-0 overflow-hidden ${colour}`} style={{ width: `${share}%` }}>
      {share > 4 && <div className="size-full px-[1.6vw] py-[2vw] sm:py-[1.6vw]"><Stretch word={word} widthToHeight={(share / 100) * 4.4} /></div>}
    </div>
  );
  const slider = {
    role: "slider",
    tabIndex: 0,
    "aria-label": "How many out of 100 said yeah",
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": guess,
    onPointerDown: drag,
    onPointerMove: drag,
    onKeyDown: press,
  };

  return (
    <section>
      <GameTop game="guess" step={index} of={ROUND_SIZE} marks={misses.map((m) => m <= 10)} />
      <div className="wrap flex flex-col justify-end pb-5 pt-4 sm:pt-6">
        <p className="mb-2 text-lg text-muted">{debate.poll.by} asked {debate.poll.who}</p>
        <h1 ref={top} tabIndex={-1} className="display text-[clamp(2.1rem,4vw,3.4rem)]">{debate.claim}</h1>
      </div>

      <div
        {...(locked ? { role: "img", "aria-label": `${debate.yeah}% yeah, ${meh}% meh, ${debate.nah}% nah` } : slider)}
        className={`relative flex h-[42vw] max-h-[min(24rem,31svh)] min-h-36 touch-pan-y select-none focus-visible:-outline-offset-8 focus-visible:outline-ink ${locked ? "" : "cursor-ew-resize"}`}
      >
        {part("YEAH", locked ? debate.yeah : guess, "bg-yeah")}
        {part("MEH", locked ? meh : 0, "bg-meh")}
        {part(locked ? "NAH" : "REST", locked ? debate.nah : 100 - guess, locked ? "bg-nah" : "bg-meh")}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-1 bg-[#fff] shadow-[0_0_0_2px_#17141c]" style={{ left: `clamp(2px, calc(${guess}% - 2px), calc(100% - 6px))` }}>
          <span
            className={`absolute flex h-14 items-center whitespace-nowrap rounded-full border-2 border-ink bg-[#fff] px-5 text-xl font-semibold text-ink ${locked ? "bottom-3" : "top-1/2 -translate-y-1/2"}`}
            style={{ transform: `translateX(-${guess}%)${locked ? "" : " translateY(-50%)"}` }}
          >
            {locked ? `You said ${guess}%` : `‹ ${guess}% ›`}
          </span>
        </div>
      </div>

      <div ref={result} className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-4 py-5 text-lg max-sm:scroll-mb-20">
        <div aria-live="polite" className="max-w-2xl flex-[1_1_20rem]">
          {locked ? (
            <>
              <Verdict good={off <= 10}>{off === 0 ? "Exactly right" : `${off} off`}</Verdict>
              <p className="mt-3 text-xl leading-snug">{reaction(off)} {debate.joke}</p>
              <p className="text-base text-muted">{debate.yeah}% said yeah and {debate.nah}% said nah. {pollLine(debate)} {debate.poll.asked}. <a href={debate.poll.url} target="_blank" rel="noreferrer" className="link text-text">See the poll</a></p>
            </>
          ) : (
            <p className="text-muted">Drag the bar. How many out of 100 said yeah?</p>
          )}
        </div>
        {locked ? (
          <button type="button" className="pill pill-solid min-h-14 px-8 text-lg" onClick={() => go(() => setIndex(index + 1))}>{index + 1 === ROUND_SIZE ? "See my score" : "Next one"}</button>
        ) : (
          <button type="button" className="pill pill-solid min-h-14 px-8 text-lg" onClick={lock}>Lock it in</button>
        )}
      </div>
    </section>
  );
}
