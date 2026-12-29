"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Burst } from "./Burst";
import { CrowdWord } from "./CrowdWord";
import { ShareButton } from "./ShareButton";
import { Stretch } from "./Stretch";
import { happened } from "@/lib/use-progress";
import { mehOf, pollLine, type Debate } from "@/lib/debates";
import { mapHref } from "@/lib/links";
import { useMoving, useOnScreen } from "@/lib/use-moving";

type Side = "yeah" | "nah";

const TUG = [53, 46, 55, 48, 44, 52]; // how much the pink word has while nobody has picked. It says nothing, it only pulls.

/**
 * A claim and two huge words full of people, half the screen each. They pull at each other until you point at one.
 * Press one and they stretch to how people really split.
 * The choice stays in this component. It is not saved, sent or counted: the points only know that you picked something. With more than one debate, "Next fight"
 * moves on.
 */
export function PickASide({ debates, heading: Heading = "h1" }: { debates: Debate[]; heading?: "h1" | "h2" }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Side | null>(null);
  const [lean, setLean] = useState<Side | null>(null);
  const [tug, setTug] = useState(0);
  const [burst, setBurst] = useState<{ word: string; x: number; y: number; id: number } | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const moving = useMoving();
  const seen = useOnScreen(bar);
  const pulls = moving && seen && !picked && !lean;
  const debate = debates[index];
  const meh = mehOf(debate);
  const rest = tug === 0 ? 50 : TUG[tug % TUG.length];
  const width = picked ? { yeah: debate.yeah, meh, nah: debate.nah } : { yeah: lean ? (lean === "yeah" ? 56 : 44) : rest, meh: 0, nah: lean ? (lean === "nah" ? 56 : 44) : 100 - rest };

  useEffect(() => {
    if (!pulls) return;
    const timer = setInterval(() => setTug((n) => n + 1), 2400);
    return () => clearInterval(timer);
  }, [pulls]);

  function next() {
    setIndex((index + 1) % debates.length);
    setPicked(null);
  }

  function pick(name: Side, e: MouseEvent<HTMLElement>) {
    if (name === picked) return;
    const box = e.currentTarget.getBoundingClientRect();
    const byKeyboard = e.detail === 0; // then there is no mouse position, so it starts in the middle of the word
    setBurst({ word: name.toUpperCase(), x: byKeyboard ? box.x + box.width / 2 : e.clientX, y: byKeyboard ? box.y + box.height / 2 : e.clientY, id: (burst?.id ?? 0) + 1 });
    happened({ type: picked ? "switch" : "pick", slug: debate.slug }); // the debate, never the side
    setPicked(name);
  }

  const side = (name: Side, colour: string) => (
    <button
      onClick={(e) => pick(name, e)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setLean(name)}
      onPointerLeave={() => setLean(null)}
      aria-pressed={picked === name}
      aria-label={name === "yeah" ? "Yeah, I agree" : "Nah, I disagree"}
      style={{ width: `${width[name]}%` }}
      className={`stretchy group relative min-w-0 cursor-pointer overflow-hidden px-[1.6vw] py-[2vw] focus-visible:-outline-offset-8 focus-visible:outline-ink sm:py-[1.6vw] ${colour}`}
    >
      <CrowdWord word={name.toUpperCase()} photo={name === "yeah" ? "crowd" : "switch"} widthToHeight={(width[name] / 100) * 4.4} />
    </button>
  );

  return (
    <section>
      <div className="wrap flex flex-col justify-end pb-7 pt-8 max-sm:min-h-56 sm:pt-12">
        <p className="mb-3 text-lg text-muted">Pick a side. Then find out how alone you are.</p>
        <Heading aria-live="polite" className="display text-[clamp(2.6rem,7vw,6rem)] sm:min-h-[2.08em]">{debate.claim}</Heading>
      </div>
      {burst && <Burst key={burst.id} {...burst} />}
      <div ref={bar} className="flex h-[34vw] max-h-[min(26rem,55svh)] min-h-44">
        {side("yeah", "bg-yeah")}
        <div aria-hidden="true" className="stretchy min-w-0 overflow-hidden bg-meh" style={{ width: `${width.meh}%` }}>
          {meh > 4 && <div className="size-full px-[8%] py-[2vw] sm:py-[1.6vw]"><Stretch word="MEH" widthToHeight={0.5} /></div>}
        </div>
        {side("nah", "bg-nah")}
      </div>
      <div className="wrap flex min-h-28 flex-wrap items-center justify-between gap-x-10 gap-y-4 py-5 text-lg">
        <div aria-live="polite" className="max-w-2xl flex-[1_1_20rem]">
          {picked ? (
            <>
              <p><strong>{debate[picked]}% are with you.</strong> {debate.joke}</p>
              <p className="text-base text-muted">{pollLine(debate)} {debate.poll.asked}. <a href={debate.poll.url} target="_blank" rel="noreferrer" className="link text-text">See the poll</a></p>
            </>
          ) : (
            <p className="text-muted">We don&apos;t save your answer, so for once you can be honest.</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {picked && <Link href={mapHref(debate.slug)} prefetch={false} className="pill pill-solid">See the best points</Link>}
          {picked && <ShareButton text={`${debate.claim}? ${debate.yeah}% say yeah, ${debate.nah}% say nah. Fight me.`} path={`/debate/${debate.slug}`} />}
          {debates.length > 1 && <button type="button" className="pill text-lg" onClick={next}>Next fight</button>}
        </div>
      </div>
    </section>
  );
}
