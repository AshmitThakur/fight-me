"use client";

import { useState } from "react";
import { Stretch } from "./Stretch";
import { Numbers } from "./YeahNah";
import { mehOf, type Debate } from "@/lib/debates";
import { happened, useProgress } from "@/lib/use-progress";

type Side = "yeah" | "nah";

/**
 * The small version of PickASide, for lists. Half YEAH and half NAH until you press one, and then the real poll.
 * A debate you picked before shows its poll at once: the device remembers that you picked, never what.
 */
export function DebateBar({ debate, shape, className }: { debate: Debate; shape: number; className: string }) {
  const [picked, setPicked] = useState<Side | null>(null);
  const [lean, setLean] = useState<Side | null>(null);
  const before = useProgress()?.picks.includes(debate.slug) ?? false;
  const open = picked !== null || before;
  const meh = mehOf(debate);
  const width = open ? { yeah: debate.yeah, nah: debate.nah } : { yeah: lean ? (lean === "yeah" ? 56 : 44) : 50, nah: lean ? (lean === "nah" ? 56 : 44) : 50 };

  function pick(name: Side) {
    if (name === picked) return;
    happened({ type: open ? "switch" : "pick", slug: debate.slug }); // the debate, never the side
    setPicked(name);
  }

  const side = (name: Side, colour: string) => (
    <button
      type="button"
      onClick={() => pick(name)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setLean(name)}
      onPointerLeave={() => setLean(null)}
      aria-pressed={picked === name}
      aria-label={`${name === "yeah" ? "Yeah" : "Nah"}: ${debate.claim}`}
      style={{ width: `${width[name]}%` }}
      className={`stretchy h-full min-w-0 cursor-pointer overflow-hidden px-[1.1%] py-[1.1%] focus-visible:-outline-offset-4 focus-visible:outline-ink ${colour}`}
    >
      {width[name] > 4 && <Stretch word={name.toUpperCase()} widthToHeight={(width[name] / 100) * shape} />}
    </button>
  );

  return (
    <div>
      <div className={`mb-1.5 flex ${className}`}>
        {side("yeah", "bg-yeah")}
        <div aria-hidden="true" className="stretchy h-full min-w-0 overflow-hidden bg-meh" style={{ width: `${open ? meh : 0}%` }}>
          {open && meh > 4 && <div className="size-full px-[8%] py-[8%]"><Stretch word="MEH" widthToHeight={(meh / 100) * shape} /></div>}
        </div>
        {side("nah", "bg-nah")}
      </div>
      <div aria-live="polite" className="min-h-5">
        {open && <Numbers yeah={debate.yeah} meh={meh} nah={debate.nah} />}
        {picked && <p className="mt-1"><strong>{debate[picked]}% are with you.</strong> {debate.joke}</p>}
      </div>
    </div>
  );
}
