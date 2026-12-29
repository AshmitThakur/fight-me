"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Photo } from "./Photo";
import { ShareButton } from "./ShareButton";
import { Numbers, YeahNah } from "./YeahNah";
import { happened } from "@/lib/use-progress";
import type { Chat, Line } from "@/lib/chats";

/** Dates come along with the message after them, so every press shows something new. */
function reveal(lines: Line[], shown: number): number {
  let next = shown + 1;
  while (next < lines.length && "date" in lines[next - 1]) next++;
  return next;
}

const COLOURS = ["bg-nah", "bg-meh", "bg-[#fff] dark:bg-[#f4f1f7]"];

/** How long somebody "types" before a message comes: longer messages take longer, like in a real chat. */
const typingTime = (line: Line | undefined) => 500 + ("says" in (line ?? {}) ? Math.min(1600, (line as { says: string }).says.length * 28) : 500);

/** One group chat, one message at a time. Press for the next one, or let it run and watch it happen. */
export function ChatPlayer({ chat, next }: { chat: Chat; next: { slug: string; group: string } }) {
  const [shown, setShown] = useState(() => reveal(chat.lines, reveal(chat.lines, 0)));
  const [runs, setRuns] = useState(false);
  const latest = useRef<HTMLDivElement>(null);
  const ending = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const done = shown >= chat.lines.length;
  const others = [...new Set(chat.lines.flatMap((l) => ("from" in l && l.from !== chat.right ? [l.from] : [])))];

  useEffect(() => {
    if (!started.current) return; // don't scroll the page by itself when it opens
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ending.current) ending.current.focus(); // the button is gone, so the page and the keyboard move on to the facts
    else latest.current?.scrollIntoView({ block: "end", behavior: calm ? "auto" : "smooth" });
  }, [shown]);

  const nextLine = chat.lines.slice(shown).find((l) => !("date" in l));
  const typist = runs && nextLine && "from" in nextLine ? nextLine.from : null;
  const showNext = useEffectEvent(() => show(reveal(chat.lines, shown)));
  useEffect(() => {
    if (!runs || done) return;
    const timer = setTimeout(showNext, typingTime(nextLine));
    return () => clearTimeout(timer);
  }, [runs, done, nextLine]);

  function show(count: number) {
    started.current = true;
    setShown(count);
    if (count >= chat.lines.length) happened({ type: "chat", slug: chat.slug });
  }

  return (
    <>
      <div role="log" aria-label={chat.group} className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-[clamp(1.25rem,4vw,3rem)] pt-8">
        {chat.lines.slice(0, shown).map((line, i) => {
          if ("date" in line) return <p key={i} className="pb-1 pt-7 text-center font-semibold">{line.date}</p>;
          if ("event" in line) return <p key={i} className="chat-in mx-auto max-w-md py-1.5 text-center text-muted">{line.event}</p>;
          const mine = line.from === chat.right;
          const before = chat.lines[i - 1];
          const sameAsBefore = before && "from" in before && before.from === line.from;
          return (
            <div key={i} className={`chat-in flex max-w-[82%] flex-col ${mine ? "items-end self-end" : "items-start self-start"} ${sameAsBefore ? "" : "mt-2"}`}>
              {sameAsBefore ? <span className="sr-only">{line.from}</span> : <span className="px-3 pb-1 text-sm text-muted">{line.from}</span>}
              {"photo" in line && <Photo id={line.photo} sizes="18rem" className="aspect-[4/3] w-64 rounded-[1.4rem]" />}
              {"says" in line && (
                <p className={`rounded-[1.4rem] px-5 py-2.5 text-xl leading-snug text-ink ${mine ? "rounded-br-md bg-yeah" : `rounded-bl-md ${COLOURS[others.indexOf(line.from) % COLOURS.length]}`}`}>{line.says}</p>
              )}
              {"poll" in line && (
                <div className="w-[min(26rem,72vw)]">
                  <YeahNah yeah={line.poll.yeah} meh={100 - line.poll.yeah - line.poll.nah} nah={line.poll.nah} shape={6} className="mb-1 h-16" />
                  <Numbers yeah={line.poll.yeah} meh={100 - line.poll.yeah - line.poll.nah} nah={line.poll.nah} />
                </div>
              )}
            </div>
          );
        })}
        {typist && (
          <div aria-hidden="true" className={`mt-2 flex flex-col ${typist === chat.right ? "items-end self-end" : "items-start self-start"}`}>
            <span className="px-3 pb-1 text-sm text-muted">{typist}</span>
            <span className="flex gap-1.5 rounded-[1.4rem] bg-raised px-5 py-4">{[0, 1, 2].map((n) => <span key={n} className="typing size-2.5 rounded-full bg-muted" style={{ animationDelay: `${n * 0.18}s` }} />)}</span>
          </div>
        )}
        {/* The margin keeps the newest message above the button, which floats over the bottom of the screen. */}
        <div ref={latest} className="scroll-mb-32 max-sm:scroll-mb-48" />
      </div>

      {done ? (
        <section className="mx-auto w-full max-w-3xl px-[clamp(1.25rem,4vw,3rem)] pb-20 pt-14">
          <h2 ref={ending} tabIndex={-1} className="display text-[clamp(2rem,4vw,3rem)]">What really happened</h2>
          <p className="mt-4 text-lg">{chat.facts}</p>
          <p className="mt-3 text-muted">
            The dates and numbers are real, and the messages are jokes. Check it:{" "}
            {chat.sources.map((s, i) => (
              <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noreferrer" className="link text-text">{s.name}</a></span>
            ))}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={`/chats/${next.slug}`} className="pill pill-solid text-lg">Next: {next.group}</Link>
            <Link href="/chats" className="pill text-lg">All chats</Link>
            <ShareButton text={`${chat.title}, but it's a group chat.`} path={`/chats/${chat.slug}`} />
          </div>
        </section>
      ) : (
        <div className="sticky bottom-0 max-sm:bottom-[calc(4rem+env(safe-area-inset-bottom))] mt-6 bg-[linear-gradient(transparent,var(--bg)_35%)] pb-6 pt-10">
          <div className="mx-auto flex max-w-3xl items-center justify-center gap-3 px-5">
            <button type="button" className="pill pill-solid min-h-14 px-8 text-lg" onClick={() => show(reveal(chat.lines, shown))}>Next message</button>
            <button type="button" className="pill min-h-14 bg-bg" onClick={() => { started.current = true; setRuns(!runs); }}>{runs ? "Pause" : "Let it run"}</button>
            <button type="button" className="pill min-h-14 bg-bg max-sm:hidden" onClick={() => show(chat.lines.length)}>Show all</button>
          </div>
        </div>
      )}
    </>
  );
}
