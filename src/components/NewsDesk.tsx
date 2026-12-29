"use client";

import { useRef, useState } from "react";
import type { News } from "@/lib/news";
import { PHOTOS, commonsPage } from "@/lib/photos";
import { useMoving, useOnScreen } from "@/lib/use-moving";
import { CommonsPhoto, Photo } from "./Photo";

/**
 * Today's news, one story at a time. Light stories get a dry line from us. Serious ones get none, and say so.
 * All stories lie on top of each other in one grid cell, so the page never jumps when a longer one comes along.
 */
export function NewsDesk({ news }: { news: News[] }) {
  const [at, setAt] = useState(0);
  const [rests, setRests] = useState(false); // the reader took over, so the slides stay where they are
  const box = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const moving = useMoving();
  const seen = useOnScreen(box);
  const runs = moving && seen && !rests;
  if (!news.length) return null;

  function choose(i: number) {
    setAt(i);
    setRests(true);
    // On a phone the photo sits above the list, so it can be off the screen.
    if (stage.current && stage.current.getBoundingClientRect().top < 0) stage.current.scrollIntoView({ block: "start", behavior: moving ? "smooth" : "auto" });
  }

  return (
    <section ref={box} id="news" className="scroll-mt-4 border-b border-line">
      <div className="wrap pb-14 pt-8 sm:pb-20 sm:pt-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.4rem)]">Breaking news, unfortunately</h1>
          <p className="max-w-sm text-muted">Real headlines from Wikipedia. The pink bubbles are ours, and they&apos;re jokes.</p>
        </div>
        <div className="grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-[7fr_5fr]">
          <div ref={stage} className="grid scroll-mt-4">
            {news.map((n, i) => (
              <article key={n.url + n.text} aria-hidden={i !== at} inert={i !== at} className={`col-start-1 row-start-1 flex flex-col transition-opacity duration-500 ${i === at ? "" : "pointer-events-none opacity-0"}`}>
                <div className="relative">
                  {n.photo ? <CommonsPhoto src={n.photo.src} className="aspect-[16/10] w-full" /> : <Photo id="newspaper" decorative className="aspect-[16/10] w-full" />}
                  <span className={`display absolute left-0 top-0 px-4 py-2 text-xl ${n.serious ? "bg-ink text-white" : "bg-nah text-ink"}`}>{n.serious ? "Serious" : "Less serious"}</span>
                  {n.line && <p className={`absolute bottom-4 right-4 max-w-[min(26rem,86%)] rounded-[1.4rem] rounded-br-md bg-yeah px-5 py-3 text-lg font-semibold leading-snug text-ink sm:text-xl ${i === at ? "chat-in" : ""}`}>{n.line}</p>}
                </div>
                <p className="mt-4 text-[clamp(1.2rem,1.9vw,1.55rem)] font-semibold leading-snug">{n.text}</p>
                <p className="mt-2 flex flex-wrap gap-x-5 text-muted">
                  <a href={n.url} target="_blank" rel="noreferrer" className="link py-1 text-text">Read it at {n.source}</a>
                  <PhotoCredit news={n} />
                </p>
              </article>
            ))}
          </div>
          <ol className="flex flex-col">
            {news.map((n, i) => (
              <li key={n.url + n.text} className="flex-1">
                <button type="button" aria-current={i === at ? "true" : undefined} onClick={() => choose(i)} className="relative flex h-full w-full cursor-pointer items-center gap-4 border-t border-line py-3 text-left">
                  {i === at && <span key={String(runs)} aria-hidden="true" onAnimationEnd={() => setAt((at + 1) % news.length)} className={`absolute inset-x-0 -top-px h-1 bg-yeah ${runs ? "fill-up" : ""}`} />}
                  <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${n.serious ? "bg-text" : "bg-yeah"}`} />
                  <span className={`line-clamp-2 leading-snug ${i === at ? "font-semibold" : "text-muted"}`}>{n.text}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function PhotoCredit({ news: { photo } }: { news: News }) {
  const { page, by, licence, licencePage } = photo ?? { ...PHOTOS.newspaper, page: commonsPage(PHOTOS.newspaper.file), licencePage: null };
  return <span className="py-1 text-sm leading-6">Photo: <a href={page} target="_blank" rel="noreferrer" className="link">{by}</a>, {licencePage ? <a href={licencePage} target="_blank" rel="noreferrer" className="link">{licence}</a> : licence}</span>;
}
