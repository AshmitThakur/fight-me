"use client";

import { Fragment, useState } from "react";
import { EndScreen } from "./EndScreen";
import { GameTop } from "./GameTop";
import { Photo } from "./Photo";
import { dealMoments, slotFor, timelineVerdict, TO_PLACE, type Moment } from "@/lib/moments";
import { useFocusTop } from "@/lib/use-focus";
import { happened } from "@/lib/use-progress";

/** Put each event where it belongs. You see its year only after you have placed it. */
export function TimeMachine({ day }: { day: number }) {
  const [deal, setDeal] = useState(() => dealMoments(day));
  const [line, setLine] = useState<Moment[]>([deal.start]);
  const [results, setResults] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);
  const { top, go } = useFocusTop();

  const card = deal.cards[results.length] as Moment | undefined;
  const last = deal.cards[results.length - 1] as Moment | undefined;
  const right = results.filter(Boolean).length;
  const missed = new Set(deal.cards.filter((_, i) => results[i] === false).map((m) => m.year));

  function place(slot: number) {
    if (!card) return;
    const real = slotFor(line, card);
    const all = [...results, slot === real];
    setResults(all);
    setLine([...line.slice(0, real), card, ...line.slice(real)]); // a wrong guess still ends up in the right place
    if (all.length === TO_PLACE) happened({ type: "timeline", right: all.filter(Boolean).length, of: TO_PLACE });
  }
  function again() {
    go(() => {
      const fresh = dealMoments(Date.now());
      setDeal(fresh);
      setLine([fresh.start]);
      setResults([]);
      setDone(false);
    });
  }

  if (done) {
    return <EndScreen game="timeline" top={top} headline={`${right} out of ${TO_PLACE}`} verdict={timelineVerdict(right)} again={again} brag={`I got ${right} out of ${TO_PLACE} in Time machine. ${timelineVerdict(right)}`} path="/timeline" />;
  }

  const slot = (i: number) => {
    if (!card) return null;
    const words = i === 0 ? `Before ${line[0].year}` : i === line.length ? `After ${line[i - 1].year}` : `Between ${line[i - 1].year} and ${line[i].year}`;
    return <li><button type="button" onClick={() => place(i)} className="min-h-12 w-full rounded-full border-2 border-dashed border-muted px-5 text-left font-semibold text-muted hover:border-solid hover:border-text hover:text-text">{words}</button></li>;
  };

  return (
    <>
    <GameTop game="timeline" step={results.length} of={TO_PLACE} marks={results} />
    <div className="wrap grid grid-cols-1 items-start gap-x-16 gap-y-6 pb-14 pt-4 sm:pt-8 lg:grid-cols-[5fr_7fr]">
      <div className="z-10 min-w-0 bg-bg max-lg:sticky max-lg:top-0 max-lg:-mx-5 max-lg:px-5 max-lg:pb-3 max-lg:pt-2 lg:sticky lg:top-6">
        <h1 ref={top} tabIndex={-1} className="display text-[clamp(1.5rem,4vw,3rem)]">When did this happen?</h1>
        <div aria-live="polite">
          {last && <p className="mt-1.5 text-lg"><strong>{results.at(-1) ? "Right." : "Wrong."}</strong> That was {last.year}.</p>}
          {card ? (
            <div key={card.year} className="chat-in mt-3 flex items-center gap-4 overflow-hidden rounded-2xl bg-nah text-ink lg:flex-col lg:items-start lg:gap-0">
              <Photo id={card.photo} decorative sizes="(min-width: 1024px) 36rem, 8rem" className="size-24 shrink-0 sm:size-28 lg:aspect-[16/10] lg:h-auto lg:w-full" />
              <p className="display min-w-0 pr-4 [overflow-wrap:anywhere] lg:p-6 text-[clamp(1.2rem,2.6vw,2.1rem)]">{card.what}</p>
            </div>
          ) : (
            <button type="button" autoFocus className="pill pill-solid mt-4 min-h-14 px-8 text-lg" onClick={() => go(() => setDone(true))}>See my score</button>
          )}
        </div>
        <p className="mt-2 text-muted">{results.length} of {TO_PLACE} placed, {right} right</p>
      </div>
      <ol className="flex flex-col gap-2">
        {slot(0)}
        {line.map((m, i) => (
          <Fragment key={m.year}>
            <li className={`flex items-center gap-3 rounded-2xl py-3 pl-4 pr-3 sm:gap-4 sm:pr-5 ${m === last ? "chat-in" : ""} ${missed.has(m.year) ? "bg-raised" : "bg-yeah text-ink"}`}>
              <span className="display w-[4.2rem] shrink-0 text-2xl">{m.year}</span>
              <span className="flex-1 leading-snug">{m.what}{missed.has(m.year) && <span className="block text-sm text-muted">You put this in the wrong place</span>}</span>
              <Photo id={m.photo} decorative sizes="5rem" className="size-14 shrink-0 rounded-lg min-[400px]:w-20" />
            </li>
            {slot(i + 1)}
          </Fragment>
        ))}
      </ol>
    </div>
    </>
  );
}
