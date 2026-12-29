"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "./Photo";
import { ShareButton } from "./ShareButton";
import { SUSPECTS } from "./suspects";
import { Numbers, percent, YeahNah } from "./YeahNah";
import { YearChart } from "./YearChart";
import { mapHref, postsHref } from "@/lib/links";
import type { Card, Flagged, MapView } from "@/lib/map/view";
import { isClearGap, likelyRange } from "@/lib/stats";

type Side = "yeah" | "nah";
const list = (names: string[]) => new Intl.ListFormat("en-GB").format(names);

/** The words that change with the jokes. Heavy topics always get the plain ones. */
const WORDS = {
  jokes: {
    toggle: "Jokes on",
    lead: (n: number) => `We read ${n} posts with an opinion. Everyone brought receipts, and some were blank.`,
    tiers: ["S tier", "A tier", "B tier", "C tier"],
    tierNotes: ["Annoyingly good points", "Would say this at dinner", "Fine, but you've heard it", "At least they tried"],
    flagged: "Cooked",
    flaggedNote: "The same number from each side. We checked.",
    middle: "Wait, they agree??",
    nothing: "They agree on nothing. Not even on what they're arguing about.",
    years: "The vibe shift",
    change: { up: "More yeah than there used to be, and the difference is bigger than luck.", down: "Less yeah than there used to be, and the difference is bigger than luck.", none: "It moves around, but with this few posts a year it's basically vibes." },
  },
  plain: {
    toggle: "Jokes off",
    lead: (n: number, sites: string[]) => `Based on ${n} public posts from ${list(sites)}.`,
    tiers: ["Strongest", "Second strongest", "Third strongest", "Fourth strongest"],
    tierNotes: ["", "", "", ""],
    flagged: "Weak arguments",
    flaggedNote: "The same number for each side.",
    middle: "Common ground",
    nothing: "We found no point that both sides make.",
    years: "Opinion over time",
    change: { up: "More posts agree than before, and the difference is bigger than luck.", down: "Fewer posts agree than before, and the difference is bigger than luck.", none: "No clear change. There are too few posts a year to be sure." },
  },
};

/** `guess` is what the visitor said while waiting, and only MapMaker has it. */
export function StanceMap({ map, guess }: { map: MapView; guess?: string }) {
  const [wantsJokes, setJokes] = useState(true);
  const jokes = wantsJokes && !map.heavy;
  const words = jokes ? WORDS.jokes : WORDS.plain;
  const { counts } = map;
  const total = counts.yeah + counts.meh + counts.nah;
  const yeah = likelyRange(counts.yeah, total);
  const flags = map.flagged.yeah.map((flag, i) => [flag, map.flagged.nah[i]]);

  return (
    <>
      <div className="wrap pb-7 pt-8 sm:pt-12">
        <h1 tabIndex={-1} className="display text-[clamp(2.6rem,7vw,6rem)] [overflow-wrap:anywhere]">{map.claim}</h1>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <p className="max-w-2xl text-lg text-muted">{words.lead(total, map.sources.map((s) => s.name))}</p>
          <div className="flex flex-wrap gap-3">
            {!map.heavy && <button type="button" className="pill" aria-pressed={jokes} onClick={() => setJokes(!jokes)}>{words.toggle}</button>}
            {!map.sample && <ShareButton text={`${map.claim}? ${percent(counts.yeah, total)}% of the posts say yeah, ${percent(counts.nah, total)}% say nah.${map.heavy ? "" : " Fight me."}`} path={mapHref(map.slug)} />}
          </div>
        </div>
      </div>
      <YeahNah {...counts} shape={6.5} className="h-[22vw] max-h-64 min-h-28" />
      <div className="wrap pt-3">
        <Numbers {...counts} />
        {guess && <p className="display mt-6 text-3xl">{guess}</p>}
        <p className="mt-5 max-w-3xl text-lg">
          {isClearGap(counts.yeah, counts.nah, total) ? "The gap is bigger than luck." : <strong>Too close to call.</strong>} With only {total} posts, luck alone could put yeah anywhere from {Math.round(yeah.low)}% to {Math.round(yeah.high)}%.
        </p>
        {map.poll && <p className="mt-2 max-w-3xl text-lg">{map.poll.text} <a href={map.poll.url} target="_blank" rel="noreferrer" className="link">See the poll</a></p>}
        <p className="mt-2 max-w-3xl text-muted">
          {map.sample ? "This map is a sample, and the posts in it are made up. " : ""}
          {map.skipped > 0 && `Another ${map.skipped} ${map.skipped === 1 ? "post" : "posts"} took no side. `}
          {map.notes.map((note) => `${note} `)}
          <Link href={postsHref(map.topic)} className="link text-text">{map.sample ? "Read real posts about this" : "Read the posts yourself"}</Link>
        </p>
      </div>

      {/* An argument is a chat, so it looks like one: yeahs on the left, nahs on the right. */}
      <section className="mx-auto w-full max-w-5xl px-[clamp(1.25rem,4vw,3rem)] pb-20 pt-6">
        {map.tiers.map((tier, i) => (
          <div key={i}>
            <Divider title={words.tiers[i]} note={words.tierNotes[i]} />
            {tier.yeah && <Argument side="yeah" {...tier.yeah} />}
            {tier.nah && <Argument side="nah" {...tier.nah} />}
            {i === 0 && !(tier.yeah && tier.nah) && <p className="text-center text-lg text-muted">We found no {tier.yeah ? "nah" : "yeah"} with a point we could quote.</p>}
          </div>
        ))}
        {flags.length > 0 && <Divider title={words.flagged} note={words.flaggedNote} />}
        {flags.map(([a, b]) => (
          <div key={a.quote}>
            <Weak side="yeah" jokes={jokes} {...a} />
            <Weak side="nah" jokes={jokes} {...b} />
          </div>
        ))}
        {!map.sample && <p className="mx-auto mt-10 max-w-xl text-center text-muted">Every quote is copied word for word from the post it links to. The titles are written by an AI, and it can be wrong. This is what people are arguing, not what is true.</p>}
      </section>

      <section className="bg-[linear-gradient(90deg,var(--color-yeah)_50%,var(--color-nah)_50%)] text-ink">
        <h2 className="display px-5 pt-14 text-center text-[clamp(2.4rem,6vw,5rem)]">{map.middle.length || !jokes ? words.middle : "No middle ground"}</h2>
        {map.middle.length ? (
          <ul className={`mx-auto grid max-w-5xl gap-x-[clamp(1.5rem,6vw,6rem)] gap-y-9 px-[clamp(1.25rem,4vw,3rem)] pb-10 pt-8 sm:text-center ${map.middle.length > 1 ? "grid-cols-2" : "text-center"}`}>
            {map.middle.map((point, i) => (
              <li key={point.title} className={i === map.middle.length - 1 && i % 2 === 0 && i > 0 ? "col-span-2 text-center" : ""}>
                <p className="display text-[clamp(1.2rem,2.2vw,1.6rem)]">{point.title}</p>
                <p className="mx-auto mt-2 max-w-xs">{point.text}</p>
                {point.urls.length > 0 && (
                  <p className="mt-2">
                    Read{" "}
                    {point.urls.map((url, n) => <a key={url} href={url} target="_blank" rel="noreferrer" aria-label={`Post ${n + 1} about “${point.title}”`} className="link mr-1 inline-block px-1.5 py-1">{n + 1}</a>)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mx-auto max-w-xl px-5 pb-12 pt-5 text-center text-xl">{words.nothing}</p>
        )}
        {jokes && <figure className="mx-auto w-full max-w-sm"><Photo id="cat" decorative sizes="24rem" className="aspect-square w-full" /><figcaption className="sr-only">A cat, sitting on the fence</figcaption></figure>}
      </section>

      <section className="wrap grid gap-x-16 gap-y-14 py-20 lg:grid-cols-2">
        <div>
          <h2 className="display mb-6 text-4xl">{words.years}</h2>
          {map.years.length > 0 && <YearChart years={map.years} />}
          <p className="mt-4 text-lg">{map.years.length ? words.change[map.change] : "Hacker News has too few posts about this in different years, so we can't say anything about a change."}</p>
        </div>
        <div>
          <h2 className="display mb-6 text-4xl">Who we read</h2>
          <div className="space-y-7">
            {map.sources.map((s) => (
              <div key={s.name}>
                <p className="mb-2 text-lg"><strong>{s.name}</strong> <span className="text-muted">{s.yeah + s.meh + s.nah} posts</span></p>
                <YeahNah {...s} shape={9} className="mb-1.5 h-14" />
                <Numbers {...s} />
              </div>
            ))}
          </div>
          <p className="mt-6 text-muted">Each site has its own crowd. This isn&apos;t a poll.</p>
        </div>
      </section>
    </>
  );
}

function Divider({ title, note }: { title: string; note?: string }) {
  return (
    <div className="pb-6 pt-12 text-center">
      <h2 className="display text-[clamp(2.2rem,5vw,3.6rem)]">{title}</h2>
      {note && <p className="mt-1.5 text-muted">{note}</p>}
    </div>
  );
}

function Message({ side, title, quote, picture, children }: { side: Side; title?: string; quote: string; picture?: React.ReactNode; children?: React.ReactNode }) {
  const nah = side === "nah";
  return (
    <article className={`mb-6 flex items-end gap-5 ${nah ? "flex-row-reverse" : ""}`}>
      <div className={`flex w-[88%] min-w-0 flex-col sm:w-[34rem] ${nah ? "items-end" : "items-start"}`}>
        <div className={`max-w-full rounded-[1.6rem] px-6 py-5 text-ink ${nah ? "rounded-br-md bg-nah" : "rounded-bl-md bg-yeah"}`}>
          <span className="sr-only">{nah ? "Nah:" : "Yeah:"} </span>
          {title && <h3 className="display mb-2 text-[1.55rem]">{title}</h3>}
          <p className="text-lg leading-snug [overflow-wrap:anywhere]">“{quote}”</p>
        </div>
        {children}
      </div>
      {picture && <div className="max-sm:hidden">{picture}</div>}
    </article>
  );
}

function Argument({ side, title, summary, quote, posts, from, url }: Card & { side: Side }) {
  return (
    <Message side={side} title={title} quote={quote}>
      <div className={`mt-2 max-w-md px-2 ${side === "nah" ? "text-right" : ""}`}>
        {summary && <p className="text-[17px]">{summary}</p>}
        <p className="text-sm text-muted">
          {posts === 1 ? "One post says this." : `${posts} posts say this.`} {url ? <a href={url} target="_blank" rel="noreferrer" className="link inline-block py-1 text-text">Read this one on {from}</a> : `This one is from ${from}.`}
        </p>
      </div>
    </Message>
  );
}

/** A weak argument, with the suspect who did it. Press the name to see what's wrong with it. */
function Weak({ side, jokes, quote, kind, why, url }: Flagged & { side: Side; jokes: boolean }) {
  const [open, setOpen] = useState(false);
  const { photo, name, plain } = SUSPECTS.find((s) => s.id === kind)!;
  return (
    <Message side={side} quote={quote} picture={jokes && <Photo id={photo} decorative sizes="11rem" className="h-28 w-44 shrink-0" />}>
      <div className="mt-2.5 max-w-md">
        <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${side === "nah" ? "justify-end" : ""}`}>
          <button type="button" className="pill bg-raised text-[15px]" aria-expanded={open} onClick={() => setOpen(!open)}>{jokes ? name : plain}</button>
          {url && <a href={url} target="_blank" rel="noreferrer" className="link py-1 text-sm">Read the post</a>}
        </div>
        {open && <p className="px-2 pt-2.5 text-[15px]">{why} {kind === "receipt" && "It could still be true. The post just doesn't back it up."}</p>}
      </div>
    </Message>
  );
}
