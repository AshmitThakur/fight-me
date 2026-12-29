"use client";

import { useEffect, useRef, useState } from "react";
import { CountUp } from "./CountUp";
import { EndScreen } from "./EndScreen";
import { GameTop } from "./GameTop";
import { Verdict } from "./Verdict";
import { Numbers, YeahNah } from "./YeahNah";
import { mehOf, pollLine, type Debate } from "@/lib/debates";
import { dealHigher, higherVerdict, isRight } from "@/lib/higher";
import { useFocusTop } from "@/lib/use-focus";
import { happened, useProgress } from "@/lib/use-progress";

/** Two claims. Which one did more people agree with? One mistake ends it. */
export function HigherLower({ day }: { day: number }) {
  const [deck, setDeck] = useState(() => dealHigher(day));
  const [at, setAt] = useState(0); // the claim whose number you can see
  const [said, setSaid] = useState<"more" | "fewer" | null>(null);
  const [over, setOver] = useState(false);
  const { top, go } = useFocusTop();
  const best = useProgress()?.best.higher;

  // The verdict is at the top. A button that takes the focus by itself would drag the page down to it.
  const onward = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (said === null) return;
    window.scrollTo({ top: 0 });
    onward.current?.focus({ preventScroll: true });
  }, [said]);

  const now = deck[at];
  const next = deck[at + 1];
  const right = said !== null && isRight(now, next, said);
  const streak = at + Number(right);

  function answer(what: "more" | "fewer") {
    setSaid(what);
    const correct = isRight(now, next, what);
    if (!correct || at + 2 === deck.length) happened({ type: "higher", right: at + Number(correct) });
  }
  function carryOn() {
    if (!right || at + 2 === deck.length) return go(() => setOver(true));
    setAt(at + 1);
    setSaid(null);
  }
  function again() {
    go(() => {
      setDeck(dealHigher(Date.now()));
      setAt(0);
      setSaid(null);
      setOver(false);
    });
  }

  if (over) {
    return <EndScreen game="higher" top={top} headline={`${streak} in a row`} verdict={higherVerdict(streak)} again={again} brag={`I got ${streak} in a row in Higher or lower. ${higherVerdict(streak)}`} path="/higher" />;
  }

  return (
    <section>
      <GameTop game="higher" />
      <div className="wrap flex flex-wrap min-h-20 items-center justify-between gap-x-8 gap-y-1 pb-4 pt-3 sm:pt-5">
        {said === null ? (
          <h1 ref={top} tabIndex={-1} className="display text-[clamp(1.5rem,3.6vw,2.7rem)]">Did more people say yeah to the yellow one?</h1>
        ) : (
          <h1 aria-live="polite" className="flex max-w-4xl flex-wrap items-center gap-x-5 gap-y-1.5 text-xl font-semibold leading-snug"><Verdict good={right}>{right ? "Yep" : "Nope"}</Verdict> {next.yeah}% said yeah. {next.joke}</h1>
        )}
        <p aria-live="polite" className="text-lg font-semibold">{streak} in a row{best !== undefined && <span className="font-normal text-muted">, best {best}</span>}</p>
      </div>
      <div className="grid text-ink md:min-h-[min(26rem,52svh)] md:grid-cols-2">
        <Half key={now.slug} debate={now} colour="bg-yeah" open known />
        <Half key={next.slug} debate={next} colour="bg-nah" open={said !== null}>
          {said === null && (
            <div className="grid grid-cols-2 gap-3">
              {(["more", "fewer"] as const).map((what) => (
                <button key={what} type="button" onClick={() => answer(what)} className="pill display min-h-16 justify-center border-ink bg-ink text-xl text-white hover:bg-transparent hover:text-ink sm:text-2xl">{what === "more" ? "More" : "Fewer"}</button>
              ))}
            </div>
          )}
          {said !== null && <button ref={onward} type="button" onClick={carryOn} className="pill mt-4 min-h-14 border-ink bg-ink px-8 text-lg text-white hover:bg-transparent hover:text-ink">{right && at + 2 < deck.length ? "Keep going" : "See my score"}</button>}
        </Half>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-4 py-5 text-lg">
        {said === null ? (
          <p className="max-w-2xl text-base text-muted">Different polls, different countries, different months. This is a game, not a study.</p>
        ) : (
            <div className="max-w-2xl flex-[1_1_20rem]">
              <p className="text-base text-muted">{pollLine(next)} {next.poll.asked}. <a href={next.poll.url} target="_blank" rel="noreferrer" className="link text-text">See the poll</a></p>
            </div>
        )}
      </div>
    </section>
  );
}

function Half({ debate, colour, open, known, children }: { debate: Debate; colour: string; open: boolean; known?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`flex flex-col justify-between gap-5 px-[clamp(1.25rem,4vw,3rem)] py-5 sm:py-7 ${colour}`}>
      <div>
        <p className="mb-1.5">{debate.poll.who}, {debate.poll.when}</p>
        <h2 className="display text-[clamp(1.6rem,3.2vw,2.7rem)]">{debate.claim}</h2>
      </div>
      <div>
        <p className="display text-[clamp(2.6rem,7vw,5.5rem)] leading-none">{open ? known ? `${debate.yeah}%` : <CountUp to={debate.yeah} after="%" /> : "?"}</p>
        {open && (
          <div className={`mt-2 [--muted:#17141c] ${known ? "max-sm:hidden" : ""}`}>
            <div className="border-2 border-ink"><YeahNah yeah={debate.yeah} meh={mehOf(debate)} nah={debate.nah} shape={8} className="h-12" /></div>
            <div className="mt-1"><Numbers yeah={debate.yeah} meh={mehOf(debate)} nah={debate.nah} /></div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
