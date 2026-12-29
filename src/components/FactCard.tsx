"use client";

import Link from "next/link";
import { useState } from "react";
import { FACTS } from "@/lib/facts";
import { Photo } from "./Photo";
import { ShareButton } from "./ShareButton";

/** One fact at a time, in big letters. It starts with a different one every day. */
export function FactCard({ day }: { day: number }) {
  const [at, setAt] = useState(day % FACTS.length);
  const fact = FACTS[at];
  return (
    <section className="wrap grid items-center gap-x-16 gap-y-7 py-14 sm:py-20 lg:grid-cols-2" aria-label="A fun fact">
      <div>
        <div aria-live="polite" key={at} className="page-in">
          <h2 className="display text-[clamp(1.9rem,3.6vw,3.3rem)]">{fact.says}</h2>
          <p className="mt-4 max-w-xl text-xl leading-snug">{fact.more}</p>
          <p className="mt-2 text-muted"><a href={fact.url} target="_blank" rel="noreferrer" className="link py-1">Yes, really: {fact.source}</a></p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" className="pill border-nah bg-nah text-lg text-ink" onClick={() => setAt((at + 1) % FACTS.length)}>Another one</button>
          <ShareButton label="Annoy a friend with it" text={`${fact.says} ${fact.more}`} path="/facts" />
          <Link href="/facts" className="link px-2 py-2">All {FACTS.length} facts</Link>
        </div>
      </div>
      <Photo key={fact.photo} id={fact.photo} sizes="(min-width: 1024px) 45vw, 100vw" className="page-in aspect-[16/10] w-full max-lg:order-first" />
    </section>
  );
}
