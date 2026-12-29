"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Photo } from "./Photo";
import { StanceMap } from "./StanceMap";
import { Stretch } from "./Stretch";
import { Numbers, YeahNah } from "./YeahNah";
import { isHeavy } from "@/lib/heavy";
import { mapHref, postsHref } from "@/lib/links";
import type { MapEvent, Request } from "@/lib/map/make-map";
import { readEvents } from "@/lib/map/read-events";
import type { MapView } from "@/lib/map/view";
import { isClearGap } from "@/lib/stats";
import { happened } from "@/lib/use-progress";

type Of<T extends MapEvent["type"]> = Extract<MapEvent, { type: T }>;
type Guess = "yeah" | "close" | "nah";
type State = { claim?: string; heavy?: boolean; read?: Of<"read">; tally?: Of<"sorting">["tally"]; similar?: Of<"similar">; step: number; waiting?: true; map?: MapView; problem?: Of<"problem"> };

const LOST = "The connection dropped before the map was done.";

function after(state: State, event: MapEvent): State {
  switch (event.type) {
    case "claim": return { ...state, claim: event.claim, heavy: event.heavy, step: 1 };
    case "similar": return { ...state, similar: event };
    case "waiting": return { ...state, waiting: true };
    case "read": return { ...state, waiting: undefined, read: event, step: 2 };
    case "sorting": return { ...state, tally: event.tally, step: 2 };
    case "writing": return { ...state, step: 3 };
    case "map": return { ...state, map: event.map };
    case "problem": return { ...state, problem: event };
  }
}

const resultOf = ({ counts: { yeah, meh, nah } }: MapView): Guess => (!isClearGap(yeah, nah, yeah + meh + nah) ? "close" : yeah > nah ? "yeah" : "nah");

const SAID: Record<Guess, string> = { yeah: "mostly yeah", close: "too close", nah: "mostly nah" };
const verdict = (guess: Guess, result: Guess) => (guess === result ? `You called it: ${SAID[result]}.` : `You said ${SAID[guess]}. The internet said ${SAID[result]}.`);

/** Asks for a map and shows every step while it happens. When the map is done, it takes over the page. */
export function MapMaker({ request, title }: { request: Request; title: string }) {
  const [state, setState] = useState<State>({ step: 0 });
  const [tries, setTries] = useState(0);
  const [guess, setGuess] = useState<Guess | null>(null);
  const guessed = useRef<Guess | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const body = JSON.stringify(request);

  useEffect(() => {
    const stop = new AbortController();
    async function make() {
      let last: MapEvent["type"] | undefined;
      let isNew = false;
      const handle = (event: MapEvent) => {
        last = event.type;
        if (event.type === "writing") isNew = true; // an old map skips this step
        if (event.type === "map") {
          if (event.saved) history.replaceState(null, "", mapHref(event.map.slug)); // from now on, a reload or a shared link opens the saved map
          if (isNew && !event.map.heavy) happened({ type: "map", called: guessed.current === resultOf(event.map) });
        }
        setState((s) => after(s, event));
      };
      try {
        const answer = await fetch("/api/maps", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: stop.signal });
        if (!answer.ok || !answer.body) throw new Error(`answered with ${answer.status}`);
        for await (const event of readEvents(answer.body)) handle(event);
      } catch {
        // `last` tells us below whether we got what we came for.
      }
      if (last !== "map" && last !== "problem" && !stop.signal.aborted) handle({ type: "problem", text: LOST });
    }
    // In development React mounts everything twice. Waiting a moment means the first one never asks, so no map is made for nothing.
    const timer = setTimeout(make, 0);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [body, tries]);

  const done = Boolean(state.map);
  useEffect(() => {
    if (done) page.current?.querySelector("h1")?.focus(); // the steps are gone, so screen readers and the keyboard start at the map
  }, [done]);

  if (state.map) return <div ref={page}><StanceMap map={state.map} guess={guess ? verdict(guess, resultOf(state.map)) : undefined} /></div>;

  const { problem, tally, read, step } = state;
  const heavy = state.heavy || isHeavy(title); // no games and no jokes about a war
  function again() {
    setState({ step: 0 });
    setGuess((guessed.current = null));
    setTries(tries + 1);
  }

  return (
    <>
      <div className="wrap pb-7 pt-8 sm:pt-12">
        <h1 className="display text-[clamp(2.6rem,7vw,6rem)] [overflow-wrap:anywhere]">{state.claim ?? title}</h1>
        <p className="mt-5 text-lg text-muted">{problem ? "No map this time." : state.waiting ? "Someone else is making this exact map right now. You'll get it too." : "Making the map now. It usually takes less than a minute."}</p>
      </div>
      {tally && !problem && tally.for + tally.mixed + tally.against > 0 ? (
        <YeahNah yeah={tally.for} meh={tally.mixed} nah={tally.against} shape={6.5} className="h-[22vw] max-h-64 min-h-28" />
      ) : (
        <div aria-hidden="true" className="h-[22vw] max-h-64 min-h-28 bg-meh px-[1.1%] py-[0.7%]">
          <Stretch word={problem ? (heavy ? "NO MAP" : "OOF") : ["HMMM", "READING", "SORTING", "WRITING"][step]} widthToHeight={6.5} />
        </div>
      )}
      {problem ? (
        <div role="alert" className="wrap flex flex-wrap items-center gap-x-10 gap-y-6 py-12">
          {!heavy && <Photo id="goalposts" decorative sizes="16rem" className="h-40 w-60" />}
          <div className="flex-[1_1_20rem]">
            <p className="display max-w-2xl text-3xl">{problem.text}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="pill pill-solid text-lg" onClick={again}>Try again</button>
              <Link href={postsHref(problem.search ?? title)} className="pill text-lg">Read the posts instead</Link>
              <Link href="/debates" className="pill text-lg">Pick another debate</Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="wrap grid gap-x-16 gap-y-10 pb-20 pt-3 lg:grid-cols-2">
          <div className="lg:order-2">
            {tally && <Numbers yeah={tally.for} meh={tally.mixed} nah={tally.against} />}
            {state.claim && !state.waiting && !heavy && <GuessIt guess={guess} locked={Boolean(tally)} onGuess={(g) => setGuess((guessed.current = g))} />}
          </div>
          <ol className="pt-5 text-lg" aria-label="Steps">
            <Step n={0} at={step} title="Working out what the argument is" />
            <Step n={1} at={step} title="Collecting public posts">
              {read && (
                <ul>
                  {read.sites.map((s) => <li key={s.name}>{s.name}: {s.problem ? "not answering" : s.found}</li>)}
                  <li>We keep {read.kept} of them.</li>
                </ul>
              )}
            </Step>
            <Step n={2} at={step} title="Sorting them into yeah, nah and meh">{tally && <p>{tally.done} of {tally.total}. {tally.none} took no side.</p>}</Step>
            <Step n={3} at={step} title="Finding the best points on each side" />
          </ol>
          {state.similar && <p className="lg:col-span-2">There is already a map that sounds like this: <Link href={mapHref(state.similar.slug)} className="link">{state.similar.claim}</Link></p>}
        </div>
      )}
      <p role="status" className="sr-only">{problem ? "" : ["Working out what the argument is", "Collecting posts", "Sorting posts", "Finding the best points"][step]}</p>
    </>
  );
}

function Step({ n, at, title, children }: { n: number; at: number; title: string; children?: React.ReactNode }) {
  const now = n === at;
  return (
    <li aria-current={now ? "step" : undefined} className={`flex gap-4 border-t border-line py-4 ${n > at ? "text-muted" : ""}`}>
      <span aria-hidden="true" className={`mt-[0.45em] size-3.5 shrink-0 rounded-full ${n < at ? "bg-text" : now ? "animate-pulse bg-yeah motion-reduce:animate-none" : "border-2 border-muted"}`} />
      <div>
        <p className={now ? "font-bold" : ""}>{title}<span className="sr-only">{n < at ? ", done" : ""}</span></p>
        <div className="text-base text-muted">{children}</div>
      </div>
    </li>
  );
}

const GUESSES: { id: Guess; label: string; colour: string }[] = [
  { id: "yeah", label: "Mostly yeah", colour: "aria-pressed:border-yeah aria-pressed:bg-yeah" },
  { id: "close", label: "Too close", colour: "aria-pressed:border-meh aria-pressed:bg-meh" },
  { id: "nah", label: "Mostly nah", colour: "aria-pressed:border-nah aria-pressed:bg-nah" },
];

/** Something to do while you wait. It asks what the internet thinks, not what you think. */
function GuessIt({ guess, locked, onGuess }: { guess: Guess | null; locked: boolean; onGuess: (guess: Guess) => void }) {
  if (locked && !guess) return <p className="pt-5 text-lg text-muted">Too late to guess. The votes are coming in.</p>;
  return (
    <div className="pt-5">
      <p className="display text-3xl">What will the internet say?</p>
      <p className="mb-5 mt-1 text-lg text-muted">{locked ? "Locked in. Now watch." : "Guess before the first posts are sorted. 30 XP if you call it."}</p>
      <div className="flex flex-wrap gap-3">
        {GUESSES.map((g) => (
          <button key={g.id} type="button" disabled={locked} aria-pressed={guess === g.id} onClick={() => onGuess(g.id)} className={`pill text-lg aria-pressed:text-ink disabled:cursor-default ${locked && guess !== g.id ? "opacity-50" : ""} ${g.colour}`}>{g.label}</button>
        ))}
      </div>
    </div>
  );
}
