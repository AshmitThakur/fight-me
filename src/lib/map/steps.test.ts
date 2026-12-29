import { describe, expect, it } from "vitest";
import { AskError } from "../ai/ask";
import { DEBATES } from "../debates";
import { choose } from "./choose";
import { fakeAsk, manyPosts, post } from "./fake";
import { frame, frameDebate, Refusal, toSlug } from "./frame";
import { sortBatch, sortPosts } from "./sort";
import type { SortedPost } from "./types";
import { tidy, writeArguments, type Written } from "./write";

const CLAIM = "Schools should ban phones";

describe("1. a topic becomes a claim", () => {
  it("cleans up what the AI wrote", async () => {
    const ask = fakeAsk({ frame: () => ({ verdict: "ok", claim: "schools should ban phones.", search: " school  phones ", serious: false }) });
    expect(await frame("phones in school??", ask)).toEqual({ slug: "schools-should-ban-phones", claim: CLAIM, search: "school phones", heavy: false });
  });
  it.each([["person"], ["attack"], ["unclear"]] as const)("refuses to map: %s", async (verdict) => {
    const ask = fakeAsk({ frame: () => ({ verdict, claim: "", search: "", serious: false }) });
    await expect(frame("x", ask)).rejects.toBeInstanceOf(Refusal);
  });
  it.each(["Schools should not ban phones", "Schools shouldn\u2019t ban phones", "No phones in schools", "Never ban phones", "x".repeat(90), "Tiny", ""])("doesn't accept the claim %j", async (claim) => {
    await expect(frame("phones", fakeAsk({ frame: () => ({ verdict: "ok", claim, search: "phones", serious: false }) }))).rejects.toThrow();
  });
  it("wants one to four search words, and accepts a claim with a no inside another word", async () => {
    const say = (claim: string, search: string) => frame("x", fakeAsk({ frame: () => ({ verdict: "ok", claim, search, serious: false }) }));
    await expect(say(CLAIM, " ")).rejects.toThrow("search");
    await expect(say(CLAIM, "one two three four five")).rejects.toThrow("search");
    expect((await say("Nobody needs piano lessons at 5 a.m. today", "a b c d")).claim).toBe("Nobody needs piano lessons at 5 a.m. today");
    await expect(say("राजनीति में उम्र सीमा", "age")).rejects.toThrow("address");
  });
  it("switches the jokes off for a heavy topic, even if the AI didn't notice", async () => {
    const ask = fakeAsk({ frame: () => ({ verdict: "ok", claim: "The war was avoidable", search: "war", serious: false }) });
    expect((await frame("that war", ask)).heavy).toBe(true);
  });
  it("makes addresses that work", () => {
    expect(toSlug("Café owners' tips: 20%?")).toBe("cafe-owners-tips-20");
    expect(toSlug("../../etc")).toBe("etc");
  });
  it("has a claim ready for all our own debates", () => {
    for (const d of DEBATES) expect(frameDebate(d)).toMatchObject({ slug: toSlug(d.claim), claim: d.claim });
  });
});

describe("4. choosing posts", () => {
  it("gives every site an equal turn", () => {
    const posts = [...Array.from({ length: 100 }, (_, i) => post(i, "x")), ...Array.from({ length: 10 }, (_, i) => post(200 + i, "x", { source: "bluesky" }))];
    const chosen = choose(posts, 40);
    expect(chosen).toHaveLength(40);
    expect(chosen.filter((p) => p.source === "bluesky")).toHaveLength(10);
  });
  it("leaves out no year of Hacker News", () => {
    const posts = Array.from({ length: 120 }, (_, i) => post(i, "x", { postedAt: `${i < 100 ? 2026 : 2021 + (i % 5)}-01-01T00:00:00Z` }));
    expect(new Set(choose(posts, 30).map((p) => p.postedAt.slice(0, 4))).size).toBe(6);
  });
});

describe("5. sorting posts", () => {
  it("doesn't tell the AI who wrote it, where, or when", async () => {
    const ask = fakeAsk();
    await sortBatch(CLAIM, manyPosts(3), ask);
    expect(JSON.stringify(ask.jobs[0].input)).not.toMatch(/hn|bluesky|http|202\d-/);
  });
  it("throws away a quote the AI made up, and the accusation that came with it", async () => {
    const ask = fakeAsk({ sort: () => ({ posts: [{ n: 1, stance: "for", quote: "Phones are the work of the devil", trick: "receipt", trickWhy: "No source." }] }) });
    const [sorted] = await sortBatch(CLAIM, manyPosts(1), ask);
    expect(sorted).toMatchObject({ stance: "for", quote: null, trick: null });
  });
  it("matches answers by number, not by order", async () => {
    const posts = manyPosts(10);
    const straight = await sortBatch(CLAIM, posts, fakeAsk());
    const mixedUp = await sortBatch(CLAIM, posts, fakeAsk({ sort: (a: { posts: unknown[] }) => ({ posts: a.posts.reverse() }) }));
    expect(mixedUp).toEqual(straight);
  });
  it("ignores numbers that don't exist, and refuses an answer with many gaps", async () => {
    const extra = fakeAsk({ sort: (a: { posts: object[] }) => ({ posts: [...a.posts, { ...a.posts[0], n: 99 }] }) });
    expect(await sortBatch(CLAIM, manyPosts(5), extra)).toHaveLength(5);
    await expect(sortBatch(CLAIM, manyPosts(10), fakeAsk({ sort: (a: { posts: object[] }) => ({ posts: a.posts.slice(0, 5) }) }))).rejects.toThrow("skipped");
  });
  it("goes on when one batch fails, and counts what is missing", async () => {
    let n = 0;
    const ask = fakeAsk({ sort: (a) => (++n === 2 ? new AskError("failed", "x") : a) });
    const { posts, lost } = await sortPosts(CLAIM, manyPosts(100), ask);
    expect([posts.length, lost]).toEqual([80, 20]);
  });
  it("gives up when most batches fail", async () => {
    let n = 0;
    await expect(sortPosts(CLAIM, manyPosts(100), fakeAsk({ sort: (a) => (++n <= 3 ? new AskError("busy", "x") : a) }))).rejects.toMatchObject({ reason: "busy" });
  });
  it("counts posts that the AI skipped inside a batch", async () => {
    const { posts, lost } = await sortPosts(CLAIM, manyPosts(20), fakeAsk({ sort: (a: { posts: object[] }) => ({ posts: a.posts.slice(0, 17) }) }));
    expect([posts.length, lost]).toEqual([17, 3]);
  });
  it("doesn't count invented numbers as answers", async () => {
    const ask = fakeAsk({ sort: (a: { posts: object[] }) => ({ posts: a.posts.map((p, i) => ({ ...p, n: i < 5 ? i + 1 : i + 100 })) }) });
    await expect(sortBatch(CLAIM, manyPosts(10), ask)).rejects.toThrow("skipped");
  });
  it("keeps a real accusation whole, and drops one without a reason", async () => {
    const say = (trick: string, trickWhy: string) => sortBatch(CLAIM, manyPosts(1), fakeAsk({ sort: (a: { posts: object[] }) => ({ posts: [{ ...a.posts[0], trick, trickWhy }] }) })).then((p) => p[0].trick);
    expect(await say("bus", " It changes the subject. ")).toEqual({ kind: "bus", why: "It changes the subject." });
    expect(await say("bus", "  ")).toBeNull();
    expect(await say("nothing", "Fine.")).toBeNull();
  });
  it("shows no quote from somebody who takes no side", async () => {
    const [post] = await sortBatch(CLAIM, manyPosts(1), fakeAsk({ sort: (a: { posts: object[] }) => ({ posts: [{ ...a.posts[0], stance: "none" }] }) }));
    expect(post).toMatchObject({ stance: "none", quote: null, trick: null });
  });
  it.each(["stopped", "no key"] as const)("doesn't start more batches when the reason is: %s", async (reason) => {
    const ask = fakeAsk({ sort: () => new AskError(reason, "x") });
    await expect(sortPosts(CLAIM, manyPosts(120), ask)).rejects.toMatchObject({ reason });
    expect(ask.jobs.length).toBeLessThanOrEqual(3);
  });
  it("reports progress that adds up", async () => {
    const seen: number[] = [];
    await sortPosts(CLAIM, manyPosts(50), fakeAsk(), (t) => {
      expect(t.for + t.against + t.mixed + t.none).toBe(t.done);
      seen.push(t.done);
    });
    expect(seen.at(-1)).toBe(50);
  });
});

describe("6 to 8. writing and checking the arguments", () => {
  const sorted = async () => (await sortPosts(CLAIM, manyPosts(30), fakeAsk())).posts;
  it("puts every post in at most one argument, on its own side", async () => {
    const { posts, args } = await writeArguments(CLAIM, await sorted(), fakeAsk());
    expect(args.map((a) => a.side)).toEqual(["for", "for", "against", "against"]);
    for (const p of posts) if (p.argument !== null) expect(args[p.argument].side).toBe(p.stance);
  });

  it("shows the AI each side's own posts, with the quoted ones first", async () => {
    const posts = (await sorted()).map((p, i) => (i % 3 ? p : { ...p, quote: null }));
    const ask = fakeAsk();
    await writeArguments(CLAIM, posts, ask);
    const job = ask.jobs[0];
    const input = job.input as Record<"for" | "against", { n: number; text: string }[]>;
    expect(job.strong).toBe(true);
    for (const side of ["for", "against"] as const) {
      const mine = input[side].map(({ n }) => posts[n - 1]);
      expect(mine).toHaveLength(posts.filter((p) => p.stance === side).length);
      expect(mine.every((p) => p.stance === side)).toBe(true);
      expect(mine.map((p) => Boolean(p.quote))).toEqual(mine.map((p) => Boolean(p.quote)).sort((a, b) => Number(b) - Number(a)));
      for (const { n, text } of input[side]) expect(text).toBe(posts[n - 1].quote ?? posts[n - 1].text);
    }
  });
  const s = (n: number, stance: SortedPost["stance"], quote: string | null = `quote ${n}`): [number, SortedPost] => [n, { ...post(n, "text"), stance, quote, trick: null, argument: null }];
  const numbered = new Map([s(1, "for"), s(2, "for", null), s(3, "for"), s(4, "against"), s(5, "mixed")]);
  const group = (posts: number[], best = posts[0], title = "A title.") => ({ title, summary: "A summary.", posts, best });
  const check = (w: Partial<Written>) => tidy({ for: [], against: [], middle: [], ...w }, numbered);

  it("drops posts from the other side, posts used twice, and numbers that don't exist", () => {
    const { posts, args } = check({ for: [group([1, 4, 99]), group([1, 3])] });
    expect(args).toHaveLength(2);
    expect(posts.filter((p) => p.argument === 0).map((p) => p.id)).toEqual(["hn:1"]);
    expect(posts.filter((p) => p.argument === 1).map((p) => p.id)).toEqual(["hn:3"]);
    expect(posts.find((p) => p.id === "hn:4")?.argument).toBeNull();
  });
  it("drops an argument without a real quote, or without a title", () => {
    expect(check({ for: [group([2]), group([1], 1, " . ")] }).args).toEqual([]);
  });
  it("quotes the best post first, or another one if the best has no quote", () => {
    const first = (g: Written["for"][number]) => check({ for: [g] }).posts.find((p) => p.argument === 0)?.id;
    expect(first(group([1, 3], 3))).toBe("hn:3");
    expect(first(group([1, 2], 2))).toBe("hn:1");
  });
  it("keeps at most four arguments and two shared points", () => {
    const many = new Map(Array.from({ length: 12 }, (_, i) => s(i + 1, i < 6 ? "for" : "against")));
    const { args, middle } = tidy({ for: [1, 2, 3, 4, 5, 6].map((n) => group([n])), against: [], middle: Array(3).fill({ title: "T", text: "X", posts: [1, 7] }) }, many);
    expect([args.length, middle.length]).toEqual([4, 2]);
  });
  it("only takes off the last full stop", () => expect(check({ for: [group([1], 1, "The U.S. did  it.")] }).args[0].title).toBe("The U.S. did it"));
  it("only calls it common ground if both sides are in it", () => {
    const m = (posts: number[]) => check({ middle: [{ title: "Both agree", text: "On this", posts }] }).middle.length;
    expect([m([1, 4]), m([1, 3]), m([4, 5]), m([])]).toEqual([1, 0, 0, 0]);
  });
  it("asks again when one side got nothing, because that would be unfair", async () => {
    await expect(writeArguments(CLAIM, await sorted(), fakeAsk({ write: (a: object) => ({ ...a, against: [] }) }))).rejects.toThrow('nothing usable for "against"');
  });
});
