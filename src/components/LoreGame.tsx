"use client";

import { useState } from "react";
import { EndScreen } from "./EndScreen";
import { GameTop } from "./GameTop";
import { Photo } from "./Photo";
import { Stretch } from "./Stretch";
import { SwipePhoto } from "./SwipePhoto";
import { Verdict } from "./Verdict";
import { useFocusTop } from "@/lib/use-focus";
import { happened } from "@/lib/use-progress";
import { dealRound, LORE, ROUND_SIZE, verdict } from "@/lib/lore";

/** Six cards a round. Throw the photo to one side or press a word, and the true word takes over the whole bar. */
export function LoreGame() {
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [guesses, setGuesses] = useState<boolean[]>([]);
  const { top, go } = useFocusTop();

  const cards = dealRound(round);
  const score = guesses.filter((guess, i) => guess === cards[i].real).length;

  if (index === ROUND_SIZE) {
    return (
      <>
        <EndScreen
          game="lore"
          top={top}
          headline={`${score} out of ${ROUND_SIZE}`}
          verdict={verdict(score)}
          again={() => go(() => { setRound(round + 1); setIndex(0); setGuesses([]); })}
          againLabel="Play six more"
          brag={`I got ${score} out of ${ROUND_SIZE} on Real or cap. ${verdict(score)}`}
          path="/lore"
        />
        <Archive />
      </>
    );
  }

  function answer(real: boolean) {
    if (guesses.length > index) return;
    const all = [...guesses, real];
    go(() => setGuesses(all)); // the answer is at the top, and on a phone the buttons are not
    if (all.length === ROUND_SIZE) happened({ type: "lore", right: all.filter((guess, i) => guess === cards[i].real).length, of: ROUND_SIZE });
  }

  const card = cards[index];
  const answered = guesses.length > index;
  const right = answered && guesses[index] === card.real;
  const width = (real: boolean) => (!answered ? 50 : card.real === real ? 100 : 0);

  const choice = (real: boolean) => (
    <button
      disabled={answered}
      onClick={() => answer(real)}
      aria-label={real ? "Real, it happened" : "Cap, it's made up"}
      style={{ width: `${width(real)}%` }}
      className={`stretchy min-w-0 overflow-hidden focus-visible:-outline-offset-8 focus-visible:outline-ink enabled:cursor-pointer ${real ? "bg-yeah" : "bg-nah"}`}
    >
      <span className="block size-full px-[1.6vw] py-[2.4vw] sm:py-[1.4vw]"><Stretch word={real ? "REAL" : "CAP"} widthToHeight={answered ? 10 : 5} /></span>
    </button>
  );

  return (
    <>
      <GameTop game="lore" step={index} of={ROUND_SIZE} marks={guesses.map((guess, i) => guess === cards[i].real)} />
      <div className="wrap grid items-center gap-x-14 gap-y-4 pb-5 pt-3 md:grid-cols-[5fr_7fr]">
        <SwipePhoto
          key={card.id}
          photo={card.photo}
          words={["REAL", "CAP"]}
          locked={answered}
          wrong={answered && !right}
          onSwipe={(side) => answer(side === "left")}
          className="page-in h-40 w-full md:h-[min(24rem,42svh)]"
          stamp={answered && <span aria-hidden="true" className={`stamp display absolute inset-x-0 bottom-6 mx-auto w-fit -rotate-6 border-4 border-ink px-6 py-1 text-6xl text-ink ${card.real ? "bg-yeah" : "bg-nah"}`}>{card.real ? "REAL" : "CAP"}</span>}
        />
        <div>
          <p className="mb-3 flex gap-6 text-muted"><span>{card.year}</span>{!answered && <span>Throw the photo left for real, right for cap</span>}</p>
          <h1 ref={top} tabIndex={-1} className="display text-[clamp(1.55rem,3vw,2.6rem)]">{card.claim}</h1>
          <div aria-live="polite">
            {answered && (
              <>
                <p className="mt-4"><Verdict good={right}>{right ? "You got it" : card.real ? "It really happened" : "It got you"}</Verdict></p>
                <p className="mt-3 max-w-xl text-lg">{card.facts}</p>
                <p className="mt-3 text-lg text-muted">{card.joke}</p>
              </>
            )}
          </div>
          {answered && (
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button className="pill pill-solid min-h-14 px-8 text-lg" onClick={() => go(() => setIndex(index + 1))}>{index + 1 === ROUND_SIZE ? "See my score" : "Next one"}</button>
              <a href={card.url} target="_blank" rel="noreferrer" className="link py-2">Check it on {card.source}</a>
            </div>
          )}
        </div>
      </div>
      <div className={`stretchy flex transition-[height] ${answered ? "h-14 sm:h-20" : "h-[30vw] max-h-[min(18rem,22svh)] min-h-28"}`}>
        {choice(true)}
        {choice(false)}
      </div>
    </>
  );
}

function Archive() {
  return (
    <section className="wrap pb-16">
      <h2 className="display mb-8 text-4xl">The full record</h2>
      <ul className="grid gap-x-12 md:grid-cols-2">
        {LORE.map((l) => (
          <li key={l.id} className="flex gap-5 border-t border-line py-6">
            <Photo id={l.photo} decorative sizes="7rem" className={`size-28 shrink-0 border-b-8 ${l.real ? "border-yeah" : "border-nah"}`} />
            <span>
              <strong className="leading-snug">{l.claim}</strong>
              <span className="mt-1.5 block text-[15px] text-muted">{l.real ? "Real." : "Cap."} {l.facts}</span>
              <a href={l.url} target="_blank" rel="noreferrer" className="link mt-1 inline-block py-1 text-[15px]">Check it on {l.source}</a>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
