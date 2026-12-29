"use client";

import { Fragment, useState } from "react";
import { EndScreen } from "./EndScreen";
import { GameTop } from "./GameTop";
import { Photo } from "./Photo";
import { Verdict } from "./Verdict";
import { dealMoments, gapName, slotFor, timelineVerdict, TO_PLACE, type Moment } from "@/lib/moments";
import { useFocusTop } from "@/lib/use-focus";
import { happened } from "@/lib/use-progress";

/**
 * Put each event where it belongs. There are two screens, one after the other, and each has only one thing on it:
 * the event with the gaps it could go in, and then the year it really was.
 */
export function TimeMachine({ day }: { day: number }) {
  const [deal, setDeal] = useState(() => dealMoments(day));
  const [index, setIndex] = useState(0);
  const [line, setLine] = useState<Moment[]>([deal.start]);
  const [results, setResults] = useState<boolean[]>([]);
  const [said, setSaid] = useState<string | null>(null); // the gap you chose. While this is set, you see the answer.
  const { top, go } = useFocusTop();

  const right = results.filter(Boolean).length;

  function again() {
    go(() => {
      const fresh = dealMoments(Date.now());
      setDeal(fresh);
      setIndex(0);
      setLine([fresh.start]);
      setResults([]);
      setSaid(null);
    });
  }
  if (index === TO_PLACE) {
    return <EndScreen game="timeline" top={top} headline={`${right} out of ${TO_PLACE}`} verdict={timelineVerdict(right)} again={again} brag={`I got ${right} out of ${TO_PLACE} in Time machine. ${timelineVerdict(right)}`} path="/timeline" />;
  }

  const card = deal.cards[index];
  const real = slotFor(line, card);

  function place(slot: number) {
    if (said !== null) return;
    const all = [...results, slot === real];
    go(() => {
      setResults(all);
      setSaid(gapName(line, slot));
    });
    if (all.length === TO_PLACE) happened({ type: "timeline", right: all.filter(Boolean).length, of: TO_PLACE });
  }
  function next() {
    go(() => {
      setLine([...line.slice(0, real), card, ...line.slice(real)]); // a wrong guess still ends up in the right place
      setSaid(null);
      setIndex(index + 1);
    });
  }

  if (said !== null) {
    const good = results[index];
    return (
      <>
        <GameTop game="timeline" step={index} of={TO_PLACE} marks={results} />
        <div className="wrap grid grid-cols-1 items-center gap-x-14 gap-y-5 pb-12 pt-4 sm:pt-8 lg:grid-cols-2">
          <Photo id={card.photo} decorative eager sizes="(min-width: 1024px) 50vw, 100vw" className="page-in aspect-[16/9] w-full lg:aspect-[5/4]" />
          <div>
            <h1 ref={top} tabIndex={-1} className="page-in">
              <Verdict good={good}>{good ? "Right" : "Wrong"}</Verdict>
              <span className="display mt-3 block text-[clamp(5.5rem,17vw,12rem)] leading-[0.9] tabular-nums">{card.year}</span>
            </h1>
            <p className="mt-3 text-[clamp(1.25rem,2vw,1.6rem)] font-semibold leading-snug">{card.what}</p>
            {!good && <p className="mt-2 text-lg text-muted">You said {said[0].toLowerCase() + said.slice(1)}.</p>}
            <button type="button" className="pill pill-solid mt-6 min-h-14 px-8 text-lg" onClick={next}>{index + 1 === TO_PLACE ? "See my score" : "Next one"}</button>
          </div>
        </div>
      </>
    );
  }

  const gap = (slot: number) => (
    <li><button type="button" onClick={() => place(slot)} className="min-h-14 w-full cursor-pointer rounded-2xl bg-raised px-5 text-left text-lg font-semibold transition hover:translate-x-1.5 hover:bg-yeah hover:text-ink">{gapName(line, slot)}</button></li>
  );
  return (
    <>
      <GameTop game="timeline" step={index} of={TO_PLACE} marks={results} />
      <div className="wrap grid grid-cols-1 items-start gap-x-14 gap-y-5 pb-12 pt-4 sm:pt-8 lg:grid-cols-2">
        <div key={card.year} className="page-in">
          <Photo id={card.photo} decorative eager sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[21/9] w-full lg:aspect-[16/10]" />
          <h1 ref={top} tabIndex={-1} className="display mt-4 text-[clamp(1.7rem,3.6vw,3rem)]">{card.what}</h1>
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold">When did this happen?</h2>
          <ol className="flex flex-col gap-1.5">
            {gap(0)}
            {line.map((m, i) => (
              <Fragment key={m.year}>
                <li className="flex gap-4 px-5 py-1 leading-snug text-muted"><strong className="tabular-nums text-text">{m.year}</strong> {m.what}</li>
                {gap(i + 1)}
              </Fragment>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
