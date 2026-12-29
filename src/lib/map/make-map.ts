import { AskError, type Ask, type Call } from "../ai/ask";
import { findDebate } from "../debates";
import type { SourceReport, fetchPosts } from "../pipeline/fetch-posts";
import { LIMITS } from "../quota";
import { SOURCE_NAMES } from "../sources/types";
import { choose } from "./choose";
import { frame, frameDebate, Refusal, toSlug, type Frame } from "./frame";
import { knownTopics, type KnownTopics } from "./known-topics";
import { sortPosts, type Tally } from "./sort";
import { DatabaseError, type Store } from "./store";
import type { MapData } from "./types";
import { toView, type MapView } from "./view";
import { writeArguments } from "./write";

/** What the visitor sees while the map is being made. Sent one by one, as they happen. */
export type MapEvent =
  | { type: "claim"; claim: string; heavy: boolean }
  | { type: "similar"; slug: string; claim: string }
  | { type: "waiting" }
  | { type: "read"; sites: { name: string; found: number; problem: string | null }[]; kept: number }
  | { type: "sorting"; tally: Tally }
  | { type: "writing" }
  | { type: "map"; map: MapView; saved: boolean }
  | { type: "problem"; text: string; search?: string };

export type Request = { topic: string } | { debate: string };
type Deps = {
  ask: Ask;
  calls: Call[]; // filled by `ask`, saved with the map
  store: Store;
  fetchPosts: typeof fetchPosts;
  embed: (claim: string) => Promise<number[] | null>;
  visitor: string;
  topics?: KnownTopics; // shared by all visitors
  emit: (event: MapEvent) => void;
  signal?: AbortSignal;
  hasKey?: boolean; // false: there is no AI, so don't even search for posts
  online?: boolean; // on the real site there are many servers, and only the database can count for all of them
  wait?: number;
};

const MOST_POSTS = 120;
const FEWEST_POSTS = 12;
const FEWEST_OPINIONS = 6;
const LOOKS = 40;

class Problem extends Error {}

/** The whole pipeline: claim, look for an old map, read, clean, sort, write, check, save. */
export async function makeMap(request: Request, deps: Deps): Promise<void> {
  const { ask, calls, store, visitor, emit, signal, topics = knownTopics((topic) => frame(topic, ask)) } = deps;
  let job: string | null = null;
  let found: Frame | null = null;
  try {
    const debate = "debate" in request ? findDebate(request.debate) : undefined;
    if ("debate" in request && !debate) throw new Problem("We don't have that debate.");

    const typed = debate ? debate.slug : "topic" in request ? toSlug(request.topic) : "";
    const old = typed && (await store.load(typed, true));
    if (old) return emit({ type: "map", map: toView(old), saved: true });

    if (deps.hasKey === false) throw new AskError("no key", "There is no AI key yet");
    // Without the database every server would count for itself, and the limits below would mean nothing. So: no new maps.
    if (deps.online && !store.shared) throw new DatabaseError("not shared");
    if (debate) found = frameDebate(debate);
    else {
      const { topic } = request as { topic: string };
      if (!topics.has(topic) && ((await store.count(`asks ${visitor}`)) > LIMITS.topics || (await store.count("asks everybody")) > LIMITS.topicsAll)) throw new Problem("That's a lot of topics for one day. Come back tomorrow, or pick one of our debates.");
      found = await topics.get(topic);
    }
    emit({ type: "claim", claim: found.claim, heavy: found.heavy });

    // One visitor makes the map, and everybody else who wants the same one waits for it.
    let looks = 0;
    while (!(job = await store.begin(found))) {
      if (looks++ === 0) emit({ type: "waiting" });
      if (looks > LOOKS) throw new Problem("Someone else is making this map, and it takes too long. Try again in a minute.");
      await new Promise((done) => setTimeout(done, deps.wait ?? 2_000));
      if (signal?.aborted) return;
      const theirs = await store.load(found.slug, true);
      if (theirs) return emit({ type: "map", map: toView(theirs), saved: true });
    }
    // We have the job. But somebody could have finished the same map a moment ago.
    const made = await store.load(found.slug, true);
    if (made) return emit({ type: "map", map: toView(made), saved: true });
    // We waited, but there is no map. If its visitor only left, we go on with it. If it failed, we don't: with many people waiting, everyone would try it again.
    if (looks && (await store.justFailed(found.slug))) throw new Problem("Someone else started this map, but it didn't work out. Try again.");

    // Only maps that are really made count. Reading and waiting are free.
    if ((await store.count(visitor)) > LIMITS.maps) throw new Problem(`That's ${LIMITS.maps} new maps today. Come back tomorrow, or read one that is already made.`);
    if ((await store.count("everybody")) > LIMITS.mapsAll) throw new Problem("We've made all the new maps we can for today. The ones that are already made still work.");

    const embedding = await deps.embed(found.claim);
    if (embedding) {
      const similar = await store.similar(found.slug, embedding).catch(() => null); // only a suggestion
      if (similar) emit({ type: "similar", ...similar });
    }

    const { posts: all, reports } = await deps.fetchPosts(found.search);
    const chosen = choose(all, MOST_POSTS);
    emit({ type: "read", sites: reports.map((r) => ({ name: SOURCE_NAMES[r.source], found: r.found, problem: r.problem })), kept: chosen.length });
    if (reports.every((r) => r.problem)) throw new Problem("None of the sites is answering right now. Try again in a minute.");
    if (chosen.length < FEWEST_POSTS) throw new Problem(`We only found ${chosen.length} posts about “${found.search}”. That's too few for a map.`);

    const { posts: sorted, lost } = await sortPosts(found.claim, chosen, ask, (tally) => emit({ type: "sorting", tally }));
    const sides = sorted.filter((p) => p.stance === "for" || p.stance === "against").length;
    if (sides < FEWEST_OPINIONS) throw new Problem(`We read ${sorted.length} posts, but only ${sides} of them take a side. That's too few for a map.`);

    emit({ type: "writing" });
    const written = await writeArguments(found.claim, sorted, ask);
    const data: MapData = { ...found, ...written, notes: notesFrom(reports, lost), madeAt: new Date().toISOString() };

    // The visitor waited for this map, so they get it even if saving fails.
    const saved = await store.finish(job, data, calls).catch((err) => (console.error(err), false));
    if (saved) job = null;
    emit({ type: "map", map: toView(data), saved });
  } catch (err) {
    if (signal?.aborted) return;
    if (!(err instanceof Problem || err instanceof Refusal)) console.error(err);
    emit({ type: "problem", text: explain(err), search: found?.search });
  } finally {
    if (job) await store.fail(job, signal?.aborted).catch(() => {}); // so the next visitor doesn't wait for us
  }
}

function notesFrom(reports: SourceReport[], lost: number): string[] {
  const notes = reports.flatMap((r) => (r.problem ? [`${SOURCE_NAMES[r.source]} wasn't answering, so it is missing.`] : r.note ? [`${SOURCE_NAMES[r.source]}: ${r.note}.`] : []));
  if (lost) notes.push(`${lost} ${lost === 1 ? "post" : "posts"} couldn't be sorted and ${lost === 1 ? "isn't" : "aren't"} counted.`);
  return notes;
}

function explain(err: unknown): string {
  if (err instanceof Problem || err instanceof Refusal) return err.message;
  if (err instanceof AskError) {
    if (err.reason === "no key") return "The map maker isn't connected to an AI yet. You can still read the real posts.";
    if (err.reason === "busy") return "The AI is too busy to answer, or we used up what we get for free today. Try again in a few minutes, or read the real posts.";
    return "The AI gave us an answer we don't trust, so we threw it away. Try again.";
  }
  if (err instanceof DatabaseError) return "New maps are taking a nap, because our database is. You can still read the real posts.";
  return "Something broke on our side. Try again.";
}
