"use client";

import { useState } from "react";
import { EndScreen } from "./EndScreen";
import { GameTop } from "./GameTop";
import { Photo } from "./Photo";
import { SUSPECTS } from "./suspects";
import { Verdict } from "./Verdict";
import { dealCases, lineupVerdict, ROUND_SIZE, type Case } from "@/lib/lineup";
import { useFocusTop } from "@/lib/use-focus";
import { happened } from "@/lib/use-progress";

const nameOf = (who: Case["who"]) => SUSPECTS.find((s) => s.id === who)?.name ?? "Nobody";

/** A small argument and six suspects. Who is cheating? Sometimes nobody is. */
export function LineUp({ day }: { day: number }) {
  const [cases, setCases] = useState(() => dealCases(day));
  const [picks, setPicks] = useState<Case["who"][]>([]);
  const [index, setIndex] = useState(0);
  const { top, go } = useFocusTop();
  const right = picks.filter((who, i) => who === cases[i].who).length;

  if (index === ROUND_SIZE) {
    return (
      <EndScreen
        game="lineup"
        top={top}
        headline={`${right} out of ${ROUND_SIZE}`}
        verdict={lineupVerdict(right)}
        again={() => go(() => { setCases(dealCases(Date.now())); setPicks([]); setIndex(0); })}
        brag={`I caught ${right} out of ${ROUND_SIZE} in The line-up. ${lineupVerdict(right)}`}
        path="/lineup"
      />
    );
  }

  const { said, reply, who, why } = cases[index];
  const pick = picks[index];
  const answered = pick !== undefined;

  function choose(suspect: Case["who"]) {
    if (answered) return;
    const all = [...picks, suspect];
    setPicks(all);
    if (all.length === ROUND_SIZE) happened({ type: "lineup", right: all.filter((p, i) => p === cases[i].who).length, of: ROUND_SIZE });
  }
  const look = (id: Case["who"]) => (!answered ? "bg-raised hover:bg-meh hover:text-ink cursor-pointer" : id === who ? "bg-yeah text-ink" : id === pick ? "bg-nah text-ink" : "bg-raised opacity-45");

  return (
    <>
    <GameTop game="lineup" step={index} of={ROUND_SIZE} marks={picks.map((p, i) => p === cases[i].who)} />
    <div className="wrap grid items-start gap-x-16 gap-y-7 pb-14 pt-4 sm:pt-8 lg:grid-cols-[5fr_7fr]">
      <div>
        <h1 ref={top} tabIndex={-1} className="display text-[clamp(1.8rem,5vw,3.4rem)]">What&apos;s wrong with the reply?</h1>
        <div className="mt-6 flex flex-col gap-3 text-xl leading-snug text-ink">
          <p className="max-w-[88%] self-start rounded-[1.4rem] rounded-bl-md bg-[#cfc8da] px-5 py-3">{said}</p>
          <p className="max-w-[88%] self-end rounded-[1.4rem] rounded-br-md bg-yeah px-5 py-3"><span className="sr-only">The reply: </span>{reply}</p>
        </div>
        <div aria-live="polite" className="mt-6 text-lg">
          {answered && (
            <>
              <Verdict good={pick === who}>{pick === who ? "Got them" : who === "nobody" ? "Nobody, actually" : `It was ${nameOf(who)}`}</Verdict>
              <p className="mt-3 text-xl leading-snug">{why}</p>
              <button type="button" autoFocus className="pill pill-solid mt-4 min-h-14 px-8 text-lg" onClick={() => go(() => setIndex(index + 1))}>{index + 1 === ROUND_SIZE ? "See my score" : "Next case"}</button>
            </>
          )}
        </div>
      </div>
      <div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SUSPECTS.map(({ id, photo, name, crime }) => (
            <li key={id}>
              <button type="button" disabled={answered} onClick={() => choose(id)} className={`flex h-full w-full flex-col gap-2 overflow-hidden rounded-2xl text-center transition ${answered && id === pick && pick !== who ? "shake" : ""} ${look(id)}`}>
                <Photo id={photo} decorative sizes="(min-width: 1024px) 14rem, 50vw" className="aspect-[16/10] w-full" />
                <span className="flex flex-1 flex-col justify-center px-2 pb-3 sm:px-3">
                  <span className="display block text-[clamp(1.02rem,1.7vw,1.35rem)]">{name}</span>
                  <span className="mt-1 hidden text-[15px] leading-snug sm:block">{crime}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" disabled={answered} onClick={() => choose("nobody")} className={`display mt-2 min-h-16 w-full rounded-2xl px-4 text-lg transition-colors ${look("nobody")}`}>Nobody. That was a fair reply.</button>
      </div>
    </div>
    </>
  );
}
