"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Burst } from "./Burst";
import { CrowdWord } from "./CrowdWord";
import { Stretch } from "./Stretch";
import { happened } from "@/lib/use-progress";
import { mehOf, pollLine, type Debate } from "@/lib/debates";
import { mapHref } from "@/lib/links";
import { POINTS } from "@/lib/points";
import { isMoving, useMoving, useOnScreen } from "@/lib/use-moving";

type Side = "yeah" | "nah";

const TUG = [53, 46, 55, 48, 44, 52]; // how much the pink word has while nobody has picked. It says nothing, it only pulls.

/**
 * A claim and two huge words full of people, half the screen each. They pull at each other until you point at one.
 * Press one: they stretch to how people really split, and you get the best point of the other side.
 * The choice stays on this page. It is not saved, sent or counted: the points only know that you picked something.
 */
export function PickASide({ debate, heading: Heading = "h1", top, next, onAnswer }: { debate: Debate; heading?: "h1" | "h2"; top?: ReactNode; next?: ReactNode; onAnswer?: (side: Side, changed: boolean) => void }) {
  const [first, setFirst] = useState<Side | null>(null); // the point stays the one against your first choice
  const [picked, setPicked] = useState<Side | null>(null);
  const [lean, setLean] = useState<Side | null>(null);
  const [tug, setTug] = useState(0);
  const [burst, setBurst] = useState<{ word: string; x: number; y: number; id: number } | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const moving = useMoving();
  const seen = useOnScreen(bar);
  const pulls = moving && seen && !picked && !lean;
  const meh = mehOf(debate);
  const rest = tug === 0 ? 50 : TUG[tug % TUG.length];
  const width = picked ? { yeah: debate.yeah, meh, nah: debate.nah } : { yeah: lean ? (lean === "yeah" ? 56 : 44) : rest, meh: 0, nah: lean ? (lean === "nah" ? 56 : 44) : 100 - rest };

  useEffect(() => {
    if (!pulls) return;
    const timer = setInterval(() => setTug((n) => n + 1), 2400);
    return () => clearInterval(timer);
  }, [pulls]);

  // On a small screen the answer can be below the edge. Then the page moves just far enough to show it.
  useEffect(() => {
    if (first) result.current?.scrollIntoView({ block: "nearest", behavior: !isMoving() ? "auto" : "smooth" });
  }, [first]);

  function pick(name: Side, e: MouseEvent<HTMLElement>) {
    if (name === picked) return;
    const box = e.currentTarget.getBoundingClientRect();
    const byKeyboard = e.detail === 0; // then there is no mouse position, so it starts in the middle of the word
    setBurst({ word: name.toUpperCase(), x: byKeyboard ? box.x + box.width / 2 : e.clientX, y: byKeyboard ? box.y + box.height / 2 : e.clientY, id: (burst?.id ?? 0) + 1 });
    happened({ type: picked ? "switch" : "pick", slug: debate.slug }); // the debate, never the side
    setPicked(name);
    if (!first) setFirst(name);
    onAnswer?.(name, first !== null && name !== first);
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

  const against = first === "yeah" ? "nah" : "yeah";
  const changed = first !== null && picked !== first;
  return (
    <section>
      <div className="wrap pb-5 pt-4 sm:pt-7">
        {top}
        <Heading className="display text-[clamp(2.3rem,5.4vw,4.6rem)]">{debate.claim}</Heading>
      </div>
      {burst && <Burst key={burst.id} {...burst} />}
      <div ref={bar} className="flex h-[34vw] max-h-[min(20rem,36svh)] min-h-36">
        {side("yeah", "bg-yeah")}
        <div aria-hidden="true" className="stretchy min-w-0 overflow-hidden bg-meh" style={{ width: `${width.meh}%` }}>
          {meh > 4 && <div className="size-full px-[8%] py-[2vw] sm:py-[1.6vw]"><Stretch word="MEH" widthToHeight={0.5} /></div>}
        </div>
        {side("nah", "bg-nah")}
      </div>
      <div ref={result} className="wrap scroll-mb-24 py-5 sm:scroll-mb-6 sm:py-7">
        <div aria-live="polite">
          {!picked || !first ? (
            <p className="text-lg text-muted">Tap YEAH or NAH. We don&apos;t save your answer, so you can be honest.</p>
          ) : (
            <div className="grid grid-cols-1 gap-x-14 gap-y-5 lg:grid-cols-2">
              <div>
                <p className="display text-[clamp(1.6rem,2.8vw,2.3rem)]">{debate[picked]}% are with you.</p>
                <p className="mt-1.5 text-lg">{debate.joke}</p>
                <p className="mt-1.5 text-muted max-sm:hidden">{pollLine(debate)} {debate.poll.asked}.</p>
              </div>
              <div className="chat-in">
                <p className="mb-1.5 text-muted">{changed ? "The point that got you, in our words" : "The best point against you, in our words"}</p>
                <p className={`w-fit max-w-xl rounded-[1.4rem] rounded-tl-md px-5 py-3.5 text-lg font-semibold leading-snug text-ink sm:text-xl ${against === "yeah" ? "bg-yeah" : "bg-nah"}`}>{POINTS[debate.slug][against]}</p>
              </div>
            </div>
          )}
        </div>
        {picked && first && (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {next}
              {!changed && <button type="button" className="pill min-h-14 px-6 text-lg" onClick={(e) => pick(against, e)}>OK, you changed my mind</button>}
              {changed && <p className="text-lg font-semibold">Somebody changed their mind online. Take a screenshot.</p>}
            </div>
            <p className="mt-4 flex flex-wrap gap-x-6">
              <Link href={mapHref(debate.slug)} prefetch={false} className="link py-1">Read what people post about this</Link>
              <a href={debate.poll.url} target="_blank" rel="noreferrer" className="link py-1">See the poll</a>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
