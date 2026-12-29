"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { deal, hit, isOver, isWon, startOf, type Answer, type Kind, type Opponent } from "@/lib/fight";
import { useMoving } from "@/lib/use-moving";
import { happened } from "@/lib/use-progress";
import { Burst } from "./Burst";
import { CrowdWord } from "./CrowdWord";
import { Photo } from "./Photo";

const FUSE = 14_000; // answer before it burns out for a little extra. Nothing bad happens if you don't.
const STAMP: Record<Kind | "yes" | "no", string[]> = {
  good: ["Clean hit", "Ouch", "Deleted", "Ratio"],
  weak: ["Meh", "That's it?", "Was that one?"],
  bad: ["You hit yourself", "Own goal", "Oh no"],
  yes: ["No source", "Exposed"],
  no: ["It has a source", "Oops"],
};
type Told = { said: string; answer: string; stamp: string; what: string; hurt: boolean; good: boolean };

/**
 * One fight. The photo is the opponent, and the two giant words are the health bar: whoever is winning the argument
 * takes up more of the screen. `end` draws what comes after, and `title` is the heading.
 */
export function FightRing({ opponent, level, seed, title, end }: { opponent: Opponent; level: number; seed: number; title: ReactNode; end: (won: boolean, share: number) => ReactNode }) {
  const [moves] = useState(() => deal(opponent, seed));
  const [fight, setFight] = useState(() => startOf(opponent));
  const [told, setTold] = useState<Told | null>(null);
  const [done, setDone] = useState(false);
  const [clean, setClean] = useState(true);
  const [burst, setBurst] = useState<{ word: string; x: number; y: number; id: number } | null>(null);
  const shown = useRef(0);
  const says = useRef<HTMLParagraphElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLElement>(null);
  const onward = useRef<HTMLButtonElement>(null);
  const answered = useRef(-1); // the line that already has an answer, so two very fast taps count once
  const moving = useMoving();
  const move = moves[told ? fight.at - 1 : Math.min(fight.at, moves.length - 1)];
  const over = isOver(fight, moves.length);
  const won = isWon(fight);

  useEffect(() => {
    shown.current = performance.now();
    if (told) onward.current?.focus({ preventScroll: true });
    // On a phone you may have scrolled down to the comebacks. The animal's answer is at the top, so go back up to it.
    if (fight.at && ring.current!.getBoundingClientRect().top < -8) ring.current!.scrollIntoView({ block: "start", behavior: document.documentElement.dataset.still === undefined ? "smooth" : "auto" });
  }, [fight.at, told]);

  function answer(a: Answer, said: string, back: string, slip: string, e: MouseEvent<HTMLElement>) {
    if (answered.current === fight.at) return;
    answered.current = fight.at;
    const quick = moving && e.timeStamp - shown.current < FUSE;
    const next = hit(fight, a.kind === "good" ? { ...a, quick } : a);
    const good = next.share > fight.share;
    const kind = a.kind === "source" ? (a.works ? "yes" : "no") : a.kind;
    const stamp = next.streak >= 3 ? `${next.streak} in a row` : STAMP[kind][(fight.at + level) % STAMP[kind].length];
    const box = (good ? face.current! : e.currentTarget).getBoundingClientRect();
    setBurst({ word: good ? "OOF" : kind === "weak" ? "MEH" : "OW", x: box.x + box.width / 2, y: Math.max(60, Math.min(innerHeight - 60, box.y + box.height / 2)), id: (burst?.id ?? 0) + 1 });
    setTold({ said, answer: back, stamp, good, hurt: !good && kind !== "weak", what: slip });
    setFight(next);
    if (a.kind === "bad" || kind === "no") setClean(false);
    if (isOver(next, moves.length)) happened({ type: "fight", level, won: isWon(next), clean: clean && a.kind !== "bad" && kind !== "no" });
  }

  function next() {
    if (over) return setDone(true);
    setTold(null);
    requestAnimationFrame(() => says.current?.focus({ preventScroll: true }));
  }

  const you = Math.max(9, Math.min(91, fight.share)); // both words need room to be read
  return (
    <section ref={ring} aria-label={`You against ${opponent.name}`} className="overflow-clip">
      {burst && <Burst key={burst.id} {...burst} />}
      <div className="grid grid-cols-1 wide:grid-cols-[6fr_5fr] wide:grid-rows-[minmax(min(34rem,62svh),auto)_auto]">
        <div className="relative min-h-[14.5rem] overflow-hidden bg-ink sm:min-h-[22rem]">
          <div ref={face} key={`${fight.at}${done}`} className={`absolute inset-0 ${done && won ? "keel-over" : told?.good ? "ouch" : told?.hurt ? "lunge" : ""}`}>
            <Photo id={opponent.photo} eager sizes="(min-width: 1024px) 55vw, 100vw" className="size-full object-[50%_22%]" />
          </div>
          {done && won && <p className="stamp absolute inset-0 m-auto size-fit rounded-full bg-white/15 px-6 py-2.5 text-lg font-semibold text-white">{opponent.word} left the chat</p>}
          {told && !done && <p key={`s${fight.at}`} className={`display stamp absolute right-3 top-3 -rotate-3 px-4 py-1.5 text-[clamp(1.5rem,3.4vw,2.6rem)] ${told.good ? "bg-yeah text-ink" : told.hurt ? "bg-ink text-white" : "bg-meh text-ink"}`}>{told.stamp}</p>}
          {!done && (
            <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,#17141ccc)] px-[clamp(1rem,3vw,2.5rem)] pb-5 pt-20">
              <p ref={says} tabIndex={-1} key={`q${fight.at}${Boolean(told)}`} aria-live="polite" className="chat-in w-fit max-w-xl rounded-[1.6rem] rounded-bl-md bg-white px-5 py-3.5 text-[clamp(1.15rem,2vw,1.6rem)] font-semibold leading-snug text-ink outline-none">
                <span className="sr-only">{opponent.word}: </span>{told ? told.answer : move.says}
              </p>
            </div>
          )}
        </div>
        <div className="order-3 flex flex-col justify-center px-[clamp(1.25rem,4vw,3rem)] py-5 wide:order-2 wide:py-8">
          {done ? (
            <div className="page-in">{end(won, fight.share)}</div>
          ) : (
            <>
              {title}
              {!told && fight.at === 0 && (
                <>
                  <p className="mt-2 text-lg leading-snug">{opponent.about}</p>
                  <p className="mt-2 text-lg leading-snug text-muted">Nearly everything it says is a cheap trick. Tap the reply that sees through it.</p>
                </>
              )}
              {(told || fight.at > 0) && <p className="mt-2 text-lg text-muted">You say: <strong className="text-text">{opponent.claim}</strong></p>}
              {told ? (
                <div className="page-in mt-5">
                  <p className="ml-auto w-fit max-w-[88%] rounded-[1.4rem] rounded-br-md bg-yeah px-5 py-3 text-lg font-semibold leading-snug text-ink"><span className="sr-only">You: </span>{told.said}</p>
                  <p className="mt-5 text-lg leading-snug"><strong>{move.trick}.</strong> {move.why}</p>
                  {told.what && <p className="mt-2 text-lg leading-snug text-muted">{told.what}</p>}
                  <button ref={onward} type="button" onClick={next} className="pill pill-solid mt-5 min-h-14 px-8 text-lg">{over ? "See who won" : "Keep going"}</button>
                </div>
              ) : (
                <div key={fight.at} className="page-in mt-4">
                  <div aria-hidden="true" className="mb-3 h-1.5 overflow-hidden rounded-full bg-meh/50">{moving && <div className="fill-up size-full rounded-full bg-nah [animation-direction:reverse]" style={{ animationDuration: `${FUSE}ms` }} />}</div>
                  <ul className="flex flex-col gap-2">
                    {move.options.map((o) => (
                      <li key={o.say}>
                        <button type="button" onClick={(e) => answer({ kind: o.kind }, o.say, o.answer, o.kind === "bad" ? move.slip : "", e)} className="w-full cursor-pointer rounded-2xl bg-raised px-5 py-3.5 text-left text-lg font-medium leading-snug transition hover:translate-x-1.5 hover:bg-yeah hover:text-ink">{o.say}</button>
                      </li>
                    ))}
                  </ul>
                  {!fight.asked && fight.at > 0 && (
                    <button type="button" onClick={(e) => answer({ kind: "source", works: move.source[0] }, "Source?", move.source[1], move.source[0] ? "" : "Asking for a source only hurts people who don't have one.", e)} className="mt-3 min-h-11 cursor-pointer text-left text-muted">
                      Or <span className="link text-text">ask for a source</span>. It works once, and only if there isn&apos;t one.
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      <div role="img" aria-label={`You have ${fight.share}% of the bar, ${opponent.name} has ${100 - fight.share}%`} className="order-2 flex h-[clamp(3.6rem,12vw,10rem)] wide:order-3 wide:col-span-2">
        <div className="stretchy min-w-0 overflow-hidden bg-yeah px-[1.2vw] py-[1vw]" style={{ width: `${you}%` }}><CrowdWord word="YOU" photo="crowd" widthToHeight={(you / 100) * 9} /></div>
        <div className="stretchy min-w-0 overflow-hidden bg-nah px-[1.2vw] py-[1vw]" style={{ width: `${100 - you}%` }}><CrowdWord word={opponent.word} photo={opponent.photo} widthToHeight={(1 - you / 100) * 9} /></div>
      </div>
      </div>
    </section>
  );
}
