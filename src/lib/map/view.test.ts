import { describe, expect, it } from "vitest";
import { fakeAsk, manyPosts, post } from "./fake";
import { sortPosts } from "./sort";
import type { MapData, SortedPost } from "./types";
import { changeOver, toView } from "./view";
import { writeArguments } from "./write";

const base = { slug: "schools-should-ban-phones", claim: "Schools should ban phones", search: "school phones", heavy: false, notes: [], madeAt: "2026-12-28T00:00:00Z" };
const make = async (n = 60): Promise<MapData> => ({ ...base, ...(await writeArguments(base.claim, (await sortPosts(base.claim, manyPosts(n), fakeAsk())).posts, fakeAsk())) });
const sorted = (n: number, extra: Partial<SortedPost>): SortedPost => ({ ...post(n, "t"), stance: "for", quote: "a real quote", trick: null, argument: null, ...extra });

describe("the page's version of a map", () => {
  it("has numbers that add up", async () => {
    const data = await make();
    const view = toView(data);
    const { yeah, meh, nah } = view.counts;
    expect(yeah + meh + nah + view.skipped).toBe(data.posts.length);
    for (const side of ["yeah", "meh", "nah"] as const) expect(view.sources.reduce((n, s) => n + s[side], 0)).toBe(view.counts[side]);
    expect(view.tiers.reduce((n, t) => n + (t.yeah?.posts ?? 0), 0)).toBeLessThanOrEqual(yeah);
  });
  it("links every quote to its post, and every quote is in that post", async () => {
    const data = await make();
    const view = toView(data);
    const cards = [...view.tiers.flatMap((t) => [t.yeah!, t.nah!]), ...view.flagged.yeah, ...view.flagged.nah];
    expect(cards.length).toBeGreaterThan(5);
    for (const { quote, url } of cards) expect(data.posts.find((p) => p.url === url && p.text.includes(quote))).toBeTruthy();
  });
  it("sends no full posts and no ids to the browser", async () => {
    expect(JSON.stringify(toView(await make()))).not.toMatch(/"text":"Phones should|"id":/);
  });
  it("flags the same number of posts on both sides, or none", () => {
    const trick = { kind: "bus" as const, why: "w" };
    const posts = [sorted(1, { trick }), sorted(2, { trick }), sorted(3, { trick }), sorted(4, { stance: "against", trick })];
    const both = toView({ ...base, posts, args: [], middle: [] });
    expect([both.flagged.yeah.length, both.flagged.nah.length]).toEqual([1, 1]);
    expect(toView({ ...base, posts: posts.slice(0, 3), args: [], middle: [] }).flagged).toEqual({ yeah: [], nah: [] });
  });
  it("gives both sides the same number of arguments, however many one side has", async () => {
    const data = await make();
    const without = (drop: number[]) => toView({ ...data, posts: data.posts.map((p) => (p.argument !== null && drop.includes(p.argument) ? { ...p, argument: null } : p)) }).tiers;
    expect(without([])).toHaveLength(2);
    expect(without([3])).toHaveLength(1);
    expect(without([3])[0]).toMatchObject({ yeah: { title: "Screens distract" }, nah: { title: "Safety first" } });
    expect(without([2, 3]).map((t) => t.nah)).toEqual([undefined, undefined]); // nobody on that side, so we can't show anybody
  });
  it("puts the poll next to one of our own debates", async () => {
    const view = toView({ ...(await make()), slug: "pineapple-belongs-on-pizza" });
    expect(view.poll?.text).toMatch(/YouGov asked .*% said yeah and/);
    expect(toView(await make()).poll).toBeUndefined();
  });
});

describe("numbers worked out by hand", () => {
  const year = (y: number, stances: SortedPost["stance"][], from = y * 10) => stances.map((stance, i) => sorted(from + i, { stance, postedAt: `${y}-03-01T00:00:00Z` }));
  const [f, a, m, n] = ["for", "against", "mixed", "none"] as const;
  it("counts only yeah as yeah, year by year, oldest first", () => {
    const posts = [...year(2026, [f, a, a, a, n, n]), ...year(2024, [f, f, f, a, m]), ...year(2025, [f, f, a, a])];
    const view = toView({ ...base, posts, args: [], middle: [] });
    expect(view.years).toEqual([{ year: 2024, yeah: 3, posts: 5 }, { year: 2025, yeah: 2, posts: 4 }, { year: 2026, yeah: 1, posts: 4 }]);
    expect([view.counts, view.skipped]).toEqual([{ yeah: 6, meh: 1, nah: 6 }, 2]);
  });
  it("draws no line through only two years", () => {
    expect(toView({ ...base, posts: [...year(2025, [f, f, a, a]), ...year(2026, [f, f, a, a])], args: [], middle: [] }).years).toEqual([]);
  });
  it("puts a weak argument on the side of the person who made it", () => {
    const trick = { kind: "bus" as const, why: "w" };
    const { flagged } = toView({ ...base, posts: [sorted(1, { stance: f, quote: "yeah quote", trick }), sorted(2, { stance: a, quote: "nah quote", trick })], args: [], middle: [] });
    expect([flagged.yeah[0].quote, flagged.nah[0].quote]).toEqual(["yeah quote", "nah quote"]);
  });
  it("links a shared point to at most four of its posts", () => {
    const posts = year(2026, [f, a, f, a, f, a]);
    const { middle } = toView({ ...base, posts, args: [], middle: [{ title: "T", text: "X", posts: posts.map((p) => p.id) }] });
    expect(middle).toEqual([{ title: "T", text: "X", urls: posts.slice(0, 4).map((p) => p.url) }]);
  });
  it("names the other claim when the poll asked about something close", () => {
    const poll = (extra: object) => toView({ ...base, ...extra, posts: [], args: [], middle: [] }).poll?.text;
    expect(poll({ slug: "x", search: "PINEAPPLE pizza" })).toContain("to “Pineapple belongs on pizza” and");
    expect(poll({ slug: "pineapple-belongs-on-pizza" })).not.toContain("to “");
  });
});

describe("opinion over time", () => {
  const years = (...shares: [number, number][]) => shares.map(([yeah, posts], i) => ({ year: 2021 + i, yeah, posts }));
  it("sees a real change and ignores a small one", () => {
    expect(changeOver(years([4, 20], [5, 20], [14, 20], [15, 20]))).toBe("up");
    expect(changeOver(years([15, 20], [14, 20], [5, 20], [4, 20]))).toBe("down");
    expect(changeOver(years([9, 20], [10, 20], [11, 20], [10, 20]))).toBe("none");
  });
  it("says nothing about too little", () => {
    expect([changeOver([]), changeOver(years([1, 5])), changeOver(years([0, 4], [4, 4]))]).toEqual(["none", "none", "up"]);
    expect(changeOver(years([0, 5], [0, 5]))).toBe("none");
  });
  it("leaves out years with a few posts, and Bluesky", () => {
    const posts = [...Array.from({ length: 5 }, (_, i) => sorted(i, { postedAt: "2024-01-01T00:00:00Z" })), ...Array.from({ length: 5 }, (_, i) => sorted(10 + i, { postedAt: "2025-01-01T00:00:00Z" })), ...Array.from({ length: 5 }, (_, i) => sorted(20 + i, { postedAt: "2026-01-01T00:00:00Z" })), sorted(30, { postedAt: "2023-01-01T00:00:00Z" }), sorted(31, { source: "bluesky", postedAt: "2026-01-01T00:00:00Z" })];
    expect(toView({ ...base, posts, args: [], middle: [] }).years.map((y) => [y.year, y.posts])).toEqual([[2024, 5], [2025, 5], [2026, 5]]);
  });
});
