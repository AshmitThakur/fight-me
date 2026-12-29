import { describe, expect, it, vi } from "vitest";
import { AskError } from "../ai/ask";
import { LIMITS } from "../quota";
import type { SourceReport } from "../pipeline/fetch-posts";
import { fakeAsk, manyPosts } from "./fake";
import { frame } from "./frame";
import { knownTopics, type KnownTopics } from "./known-topics";
import { makeMap, type MapEvent, type Request } from "./make-map";
import { databaseStore, memoryStore, type Store } from "./store";

const report = (source: SourceReport["source"], problem: string | null = null): SourceReport => ({ source, found: problem ? 0 : 20, ms: 1, problem });
const DROPPED = { short: 0, offTopic: 0, copies: 0, samePerson: 0, adult: 0 };

async function run(request: Request, { store = memoryStore(), ask = fakeAsk(), posts = 60, reports = [report("hn"), report("bluesky"), report("lemmy")], ...rest }: { store?: Store; ask?: ReturnType<typeof fakeAsk>; posts?: number; reports?: SourceReport[]; visitor?: string; signal?: AbortSignal; hasKey?: boolean; online?: boolean; topics?: KnownTopics; embed?: () => Promise<number[] | null> } = {}) {
  const events: MapEvent[] = [];
  const fetchPosts = vi.fn(async () => ({ posts: manyPosts(posts), reports, dropped: DROPPED }));
  await makeMap(request, { ask, calls: [], store, fetchPosts, embed: async () => null, visitor: "me", emit: (e) => events.push(e), wait: 1, ...rest });
  return { events, last: events.at(-1)!, fetchPosts, ask, store };
}
const problem = (e: MapEvent) => (e.type === "problem" ? e.text : `not a problem but "${e.type}"`);

describe("making a map", () => {
  it("goes through every step in order and ends with a saved map", async () => {
    const { events, last } = await run({ topic: "phones in school" });
    expect([...new Set(events.map((e) => e.type))]).toEqual(["claim", "read", "sorting", "writing", "map"]);
    expect(last).toMatchObject({ type: "map", saved: true, map: { claim: "Schools should ban phones" } });
  });
  it("doesn't make the same map twice", async () => {
    const store = memoryStore();
    await run({ topic: "phones in school" }, { store });
    const again = await run({ topic: "phones in school" }, { store });
    expect(again.fetchPosts).not.toHaveBeenCalled();
    expect(again.last.type).toBe("map");
    const exact = await run({ topic: "Schools should ban phones" }, { store });
    expect(exact.ask.jobs).toHaveLength(0); // typed exactly like the claim, so not even that needs an AI
  });
  it("uses our own claim for our own debate", async () => {
    const { ask, events } = await run({ debate: "a-hot-dog-is-a-sandwich" });
    expect(ask.jobs.some((j) => j.step === "frame")).toBe(false);
    expect(events[0]).toEqual({ type: "claim", claim: "A hot dog is a sandwich", heavy: false });
    expect(problem((await run({ debate: "nope" })).last)).toMatch("don't have that debate");
  });
  it("lets the second visitor wait for the first one's map", async () => {
    const store = memoryStore();
    const [a, b] = await Promise.all([run({ topic: "phones" }, { store }), run({ topic: "phones!" }, { store })]);
    const asked = [a, b].map((r) => r.fetchPosts.mock.calls.length).sort();
    expect(asked).toEqual([0, 1]);
    expect([a.last.type, b.last.type]).toEqual(["map", "map"]);
  });
  it("says what it read, and what was lost on the way", async () => {
    const noted = { ...report("hn"), note: "2023 missing" };
    let n = 0;
    const ask = fakeAsk({ sort: (a: { posts: object[] }) => (++n === 1 ? { posts: a.posts.slice(1) } : a) });
    const { events, last } = await run({ topic: "phones" }, { ask, reports: [noted, report("bluesky", "answered with error 403")] });
    expect(events.find((e) => e.type === "read")).toEqual({ type: "read", kept: 60, sites: [{ name: "Hacker News", found: 20, problem: null }, { name: "Bluesky", found: 0, problem: "answered with error 403" }] });
    expect(last.type === "map" && last.map.notes).toEqual(["Hacker News: 2023 missing.", "Bluesky wasn't answering, so it is missing.", "1 post couldn't be sorted and isn't counted."]);
  });
  it("replaces a map after a week, but keeps showing the old one until then", async () => {
    let now = Date.now();
    const store = memoryStore(() => now);
    await run({ topic: "phones" }, { store });
    now += 6 * 86_400_000;
    expect((await run({ topic: "schools should ban phones" }, { store })).fetchPosts).not.toHaveBeenCalled();
    now += 2 * 86_400_000;
    expect(await store.load("schools-should-ban-phones")).not.toBeNull();
    expect((await run({ topic: "schools should ban phones" }, { store })).fetchPosts).toHaveBeenCalled();
  });
  it("makes no new maps online while the database is away, and doesn't ask the AI anything", async () => {
    const ask = fakeAsk();
    const { last, fetchPosts } = await run({ topic: "phones" }, { ask, online: true });
    expect(problem(last)).toMatch("taking a nap");
    expect(ask.jobs).toHaveLength(0);
    expect(fetchPosts).not.toHaveBeenCalled();
    expect((await run({ topic: "phones" }, { online: true, store: { ...memoryStore(), shared: true } })).last.type).toBe("map");
  });
  it("says so when the database falls asleep half way, and asks the AI for no map", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const ask = fakeAsk();
    const store = { ...databaseStore(async () => ({ data: null, error: { message: "Project paused" } })) };
    expect(problem((await run({ topic: "phones" }, { ask, store, online: true })).last)).toMatch("taking a nap");
    expect(ask.jobs).toHaveLength(0);
    log.mockRestore();
  });
  it("has a daily limit for everybody together", async () => {
    const store = memoryStore();
    for (let i = 0; i < LIMITS.mapsAll; i++) await store.count("everybody");
    expect(problem((await run({ topic: "phones" }, { store })).last)).toMatch("already made still work");
    for (let i = 0; i < LIMITS.topicsAll; i++) await store.count("asks everybody");
    expect(problem((await run({ topic: "another" }, { store })).last)).toMatch("a lot of topics");
  });
  it("tells the server's log about bugs, but not about ordinary refusals", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await run({ topic: "x" }, { ask: fakeAsk({ frame: () => ({ verdict: "person", claim: "", search: "", serious: false }) }) });
    await run({ topic: "phones" }, { posts: 3 });
    expect(log).not.toHaveBeenCalled();
    await run({ topic: "phones" }, { ask: fakeAsk({ write: () => new TypeError("oops") }) });
    expect(log).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });
  it("names a missing site on the map", async () => {
    const { last } = await run({ topic: "phones" }, { reports: [report("hn"), report("bluesky", "answered with error 403"), report("lemmy")] });
    expect(last.type === "map" && last.map.notes).toEqual(["Bluesky wasn't answering, so it is missing."]);
  });
});

it("tells the page early that a topic is serious, so it can drop the games", async () => {
  const ask = fakeAsk({ frame: () => ({ verdict: "ok", claim: "The war was avoidable", search: "war", serious: true }) });
  const { events, last } = await run({ topic: "that war" }, { ask });
  expect(events[0]).toMatchObject({ type: "claim", heavy: true });
  expect(last.type === "map" && last.map.heavy).toBe(true);
});

describe("when something goes wrong", () => {
  it.each([
    ["too few posts", { posts: 5 }, /only found 5 posts/],
    ["every site down", { posts: 0, reports: [report("hn", "x"), report("bluesky", "x"), report("lemmy", "x")] }, /None of the sites/],
    ["no key", { ask: fakeAsk({ sort: () => new AskError("no key", "x") }) }, /isn't connected to an AI/],
    ["a busy AI", { ask: fakeAsk({ sort: () => new AskError("busy", "x") }) }, /too busy/],
    ["an AI that can't write", { ask: fakeAsk({ write: () => new AskError("failed", "x") }) }, /threw it away/],
    ["nobody taking a side", { ask: fakeAsk({ sort: (a: { posts: object[] }) => ({ posts: a.posts.map((p) => ({ ...p, stance: "none", quote: "" })) }) }) }, /only 0 of them take a side/],
    ["a bug", { ask: fakeAsk({ sort: () => new TypeError("secret detail") }) }, /Something broke/],
  ])("explains %s, and frees the topic for the next visitor", async (_, options, text) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const store = memoryStore();
    const { last } = await run({ topic: "phones" }, { store, ...options });
    expect(problem(last)).toMatch(text);
    expect(problem(last)).not.toContain("secret");
    expect((await run({ topic: "phones" }, { store })).last.type).toBe("map");
  });
  it("doesn't search for posts when there is no AI to sort them", async () => {
    const store = memoryStore();
    const { last, fetchPosts } = await run({ debate: "pineapple-belongs-on-pizza" }, { store, hasKey: false });
    expect(problem(last)).toMatch("isn't connected to an AI");
    expect(fetchPosts).not.toHaveBeenCalled();
    await run({ topic: "schools should ban phones" }, { store });
    expect((await run({ topic: "schools should ban phones" }, { store, hasKey: false })).last.type).toBe("map"); // old maps still work
  });
  it("still shows the map if saving fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const store = { ...memoryStore(), finish: async () => { throw new Error("database is down"); } };
    expect((await run({ topic: "phones" }, { store })).last).toMatchObject({ type: "map", saved: false });
  });
  /** An AI that gives every topic its own claim. */
  const everyTopic = () => fakeAsk({ frame: (_: never, { topic }: { topic?: string }) => ({ verdict: "ok", claim: `We should allow ${topic}`, search: "x", serious: false }) });
  it("stops a visitor after a few new maps, but reading stays free", async () => {
    const store = memoryStore();
    const ask = everyTopic();
    for (let i = 0; i < LIMITS.maps; i++) expect((await run({ topic: `idea ${i}` }, { store, ask })).last.type).toBe("map");
    const oneMore = await run({ topic: "idea 10" }, { store, ask });
    expect(problem(oneMore.last)).toMatch(`${LIMITS.maps} new maps today`);
    expect(oneMore.fetchPosts).not.toHaveBeenCalled();
    expect((await run({ topic: "idea 3" }, { store, ask })).last.type).toBe("map");
    expect((await run({ topic: "idea 10" }, { store, ask, visitor: "somebody else" })).last.type).toBe("map");
  });
  it("lets a hundred friends open the same topic without using up the day", async () => {
    const store = memoryStore();
    const ask = everyTopic();
    const topics = knownTopics((topic) => frame(topic, ask));
    const friends = await Promise.all(Array.from({ length: 100 }, (_, i) => run({ topic: i % 2 ? "Cold coffee" : "cold  coffee" }, { store, ask, topics, visitor: `friend ${i}` })));
    expect(friends.every((f) => f.last.type === "map")).toBe(true);
    expect(new Set(friends.map((f) => f.last.type === "map" && f.last.map.madeAt)).size).toBe(1);
    expect(ask.jobs.filter((j) => j.step === "frame")).toHaveLength(1);
    expect(await store.count("everybody")).toBe(2); // one map, and this look
  });
  it("tells everyone who waited when it fails, and doesn't let each of them try it again", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const store = memoryStore();
    const ask = fakeAsk({ write: () => new AskError("failed", "x") });
    const all = await Promise.all(Array.from({ length: 30 }, (_, i) => run({ topic: "phones" }, { store, ask, visitor: `v${i}` })));
    expect(all.filter((r) => /threw it away/.test(problem(r.last)))).toHaveLength(1);
    expect(all.filter((r) => /didn't work out/.test(problem(r.last)))).toHaveLength(29);
    expect(ask.jobs.filter((j) => j.step === "write")).toHaveLength(1);
  });
  it("lets the next one in line take over when a visitor leaves", async () => {
    const store = memoryStore();
    const stop = new AbortController();
    const slow = fakeAsk({ sort: () => { stop.abort(); return new AskError("stopped", "x"); } });
    const [left, waited] = await Promise.all([run({ topic: "phones" }, { store, ask: slow, signal: stop.signal }), run({ topic: "phones" }, { store, visitor: "other" })]);
    expect(left.last.type).not.toBe("map");
    expect(waited.events.map((e) => e.type)).toContain("waiting");
    expect(waited.last.type).toBe("map");
  });
  it("doesn't make a map that was finished a moment ago", async () => {
    const store = memoryStore();
    await run({ topic: "phones" }, { store });
    let first = true; // the first look comes too early
    const late: Store = { ...store, load: async (...args) => (args[0] === "schools-should-ban-phones" && first ? ((first = false), null) : store.load(...args)) };
    const { last, fetchPosts } = await run({ topic: "Schools should ban phones" }, { store: late });
    expect(last.type).toBe("map");
    expect(fetchPosts).not.toHaveBeenCalled();
  });
  it("limits how many topics somebody can throw at the AI", async () => {
    const store = memoryStore();
    const ask = fakeAsk({ frame: () => ({ verdict: "unclear", claim: "", search: "", serious: false }) });
    for (let i = 0; i < 40; i++) await run({ topic: `nonsense ${i}` }, { store, ask });
    expect(problem((await run({ topic: "one more" }, { store, ask })).last)).toMatch("a lot of topics");
    expect((await run({ debate: "pineapple-belongs-on-pizza" }, { store })).last.type).toBe("map"); // needs no such question
  });
  it("says nothing more to a visitor who left, and frees the topic", async () => {
    const store = memoryStore();
    const stop = new AbortController();
    const { events } = await run({ topic: "phones" }, { store, signal: stop.signal, ask: fakeAsk({ sort: () => { stop.abort(); return new AskError("stopped", "x"); } }) });
    expect(events.map((e) => e.type)).not.toContain("problem");
    expect((await run({ topic: "phones" }, { store })).last.type).toBe("map");
  });
});

describe("the database version of the store", () => {
  it("passes errors on and checks what comes back", async () => {
    const answers = (data: unknown, message?: string) => databaseStore(async () => ({ data, error: message ? { message } : null }));
    await expect(answers(null, "permission denied").load("x")).rejects.toThrow("load_map: permission denied");
    await expect(answers({ slug: 1 }).load("x")).rejects.toThrow();
    expect(await answers(null).load("x")).toBeNull();
    expect(await answers([]).similar("x", [1])).toBeNull();
  });
  it("suggests a similar map without using it by itself", async () => {
    const store: Store = { ...memoryStore(), similar: async () => ({ slug: "allow-phones", claim: "Schools should allow phones" }) };
    const { events } = await run({ topic: "phones" }, { store, embed: async () => [1] });
    expect(events[1]).toEqual({ type: "similar", slug: "allow-phones", claim: "Schools should allow phones" });
    expect(events.at(-1)?.type).toBe("map");
  });
});
