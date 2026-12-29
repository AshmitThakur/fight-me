import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { findQuote } from "./map/quote";
import type { SortedPost } from "./map/types";
import { toView } from "./map/view";
import { tidy, type Written } from "./map/write";
import { clean } from "./pipeline/clean";
import { findTopic, partAbout } from "./pipeline/relevance";
import { load, record, type Happening } from "./progress";
import { commentToText, markdownToText, shorten } from "./text";

/**
 * Chaos tests. Instead of examples that we thought of, a library invents thousands of strange inputs, and we only
 * say what must always be true. When something breaks, it looks for the smallest input that still breaks it.
 */
const text = fc.string({ unit: "binary", maxLength: 400 }); // any Unicode at all: emoji, Arabic, control characters
const words = fc.array(fc.constantFrom("phones", "are", "not", "bad", "😀", "don’t", "“quoted”", "—", "ناس", "école", "e.g.", "a", ".", "!", "\n", "👨‍👩‍👧"), { maxLength: 120 }).map((w) => w.join(" "));
const anyText = fc.oneof(text, words, fc.tuple(words, text).map(([a, b]) => a + b));
const MANY = { numRuns: 1500 };

/** Postgres refuses text with a zero character or with half an emoji, so one of these would lose a whole map. */
const canBeSaved = (t: string) => t.isWellFormed() && !t.includes("\u0000");

describe("whatever people post", () => {
  it("comes out of the cleaning in a form we can save and show", async () => {
    const raw = fc.record({ id: fc.string(), source: fc.constant("hn" as const), url: fc.constant("https://x"), text: anyText.map((t) => `nuclear power ${t} nuclear power is a long enough post`), postedAt: fc.constant("2026-01-01T00:00:00Z"), author: fc.string() });
    await fc.assert(
      fc.property(fc.array(raw, { maxLength: 12 }), (posts) => {
        const { posts: kept, dropped } = clean(posts, "nuclear power");
        expect(kept.length + Object.values(dropped).reduce((a, b) => a + b, 0)).toBe(posts.length); // nobody disappears quietly
        for (const p of kept) {
          expect(p.text.length).toBeLessThanOrEqual(700);
          expect(canBeSaved(p.text)).toBe(true);
          expect(p.text).not.toMatch(/[\u202a-\u202e\u2066-\u2069]/); // these turn the text around on the page
          expect("author" in p).toBe(false);
        }
      }),
      MANY,
    );
  });
  it("is shortened to a piece of itself, and that piece is about the topic", async () => {
    await fc.assert(
      fc.property(words, words, fc.integer({ min: 120, max: 700 }), (before, after, max) => {
        const text = `${before} nuclear power ${after}`;
        const part = partAbout("nuclear power", text, max);
        expect(part.length).toBeLessThanOrEqual(max);
        expect(text.replace(/\s+/g, " ")).toContain(part.replace(/^…|…$/g, "").replace(/\s+/g, " ").trim());
        expect(findTopic("nuclear power", part)).not.toBe(-1);
      }),
      MANY,
    );
  });
  it("never crashes the text functions", async () => {
    await fc.assert(
      fc.property(anyText, fc.integer({ min: 2, max: 300 }), (t, max) => {
        commentToText(t);
        markdownToText(t);
        const short = shorten(t, max);
        expect(short.length).toBeLessThanOrEqual(max);
        if (t.isWellFormed()) expect(short.isWellFormed()).toBe(true); // no half emoji at the cut
      }),
      MANY,
    );
  });
});

describe("whatever the AI quotes", () => {
  const plain = (t: string) => t.replace(/\s+/g, " ");
  const bare = (q: string) => q.replace(/^…|…$/g, "").trim();
  it("is in the post, or it isn't shown", async () => {
    await fc.assert(
      fc.property(anyText, anyText, (post, quote) => {
        const found = findQuote(post, quote);
        if (found !== null) {
          expect(plain(post)).toContain(bare(found));
          expect(found.length).toBeLessThanOrEqual(262);
          if (post.isWellFormed()) expect(found.isWellFormed()).toBe(true);
        }
      }),
      MANY,
    );
  });
  it("is found when it really was copied from the post", async () => {
    const sentence = fc.array(fc.constantFrom("phones", "schools", "nobody", "listens", "because", "the", "screen", "😀", "école"), { minLength: 6, maxLength: 40 });
    await fc.assert(
      fc.property(sentence, fc.nat(), fc.nat(), (w, a, b) => {
        const from = a % (w.length - 4);
        const part = w.slice(from, from + 4 + (b % (w.length - from - 3)));
        const quote = part.join(" ");
        const found = findQuote(w.join(" "), quote);
        if (quote.length >= 12) expect(found && bare(found)).toBeTruthy();
      }),
      MANY,
    );
  });
});

const stance = fc.constantFrom("for", "against", "mixed", "none") as fc.Arbitrary<SortedPost["stance"]>;
const sorted = fc.array(
  fc.record({ stance, quote: fc.option(fc.constantFrom("a real quote", "another real quote")), trick: fc.option(fc.record({ kind: fc.constantFrom("bus", "straw") as fc.Arbitrary<"bus" | "straw">, why: fc.constant("why") })), source: fc.constantFrom("hn", "bluesky", "lemmy") as fc.Arbitrary<SortedPost["source"]>, year: fc.integer({ min: 2006, max: 2026 }) }),
  { maxLength: 60 },
).map((list) => list.map(({ year, ...p }, i): SortedPost => ({ ...p, id: `${p.source}:${i}`, url: `https://x/${i}`, text: "t", postedAt: `${year}-06-01T00:00:00Z`, argument: null })));
const numbers = fc.array(fc.integer({ min: -5, max: 80 }), { maxLength: 30 });
const group = fc.record({ title: fc.string({ maxLength: 90 }), summary: fc.string({ maxLength: 300 }), posts: numbers, best: fc.integer({ min: -5, max: 80 }) });
const written: fc.Arbitrary<Written> = fc.record({ for: fc.array(group, { maxLength: 7 }), against: fc.array(group, { maxLength: 7 }), middle: fc.array(fc.record({ title: fc.string(), text: fc.string(), posts: numbers }), { maxLength: 4 }) });

describe("whatever nonsense the AI writes", () => {
  it("the map stays honest and fair", async () => {
    await fc.assert(
      fc.property(sorted, written, (posts, nonsense) => {
        const done = tidy(nonsense, new Map(posts.map((p, i) => [i + 1, p])));
        expect(done.posts).toHaveLength(posts.length);
        for (const side of ["for", "against"]) expect(done.args.filter((a) => a.side === side).length).toBeLessThanOrEqual(4);
        for (const p of done.posts) if (p.argument !== null) expect(done.args[p.argument].side).toBe(p.stance);
        for (const m of done.middle) for (const side of ["for", "against"]) expect(m.posts.some((id) => posts.find((p) => p.id === id)?.stance === side)).toBe(true);

        const view = toView({ slug: "x", claim: "X", search: "x", heavy: false, notes: [], madeAt: "2026-12-28T00:00:00Z", ...done });
        const { yeah, meh, nah } = view.counts;
        expect(yeah + meh + nah + view.skipped).toBe(posts.length);
        expect(view.flagged.yeah.length).toBe(view.flagged.nah.length);
        const [a, b] = [view.tiers.filter((t) => t.yeah).length, view.tiers.filter((t) => t.nah).length];
        expect(a === b || a === 0 || b === 0).toBe(true);
        for (const t of view.tiers) for (const card of [t.yeah, t.nah]) if (card) expect([card.quote.length > 0, posts.some((p) => p.url === card.url)]).toEqual([true, true]);
        for (const y of view.years) expect(y.yeah).toBeLessThanOrEqual(y.posts);
      }),
      MANY,
    );
  });
});

describe("whatever is saved in the browser", () => {
  it("never crashes the game, and playing never costs points", async () => {
    const things: fc.Arbitrary<Happening> = fc.oneof(
      fc.record({ type: fc.constantFrom("pick", "switch", "chat"), slug: fc.string({ maxLength: 4 }) }) as fc.Arbitrary<Happening>,
      fc.record({ type: fc.constant("guess" as const), off: fc.integer({ min: 0, max: 100 }) }),
      fc.record({ type: fc.constant("map" as const), called: fc.boolean() }),
      fc.record({ type: fc.constant("higher" as const), right: fc.nat(37) }),
    );
    const shape = fc.record({ xp: fc.anything(), streak: fc.anything(), lastDay: fc.anything(), picks: fc.anything(), chats: fc.anything(), badges: fc.anything(), quests: fc.anything(), best: fc.anything() }, { requiredKeys: [] });
    await fc.assert(
      fc.property(fc.oneof(fc.string(), fc.json(), shape.map((s) => JSON.stringify(s) ?? "")), fc.array(things, { maxLength: 12 }), fc.nat(40_000), (saved, played, day) => {
        let p = load(saved);
        for (const h of played) {
          const next = record(p, h, day, 12).progress;
          expect(next.xp).toBeGreaterThanOrEqual(p.xp);
          expect(new Set(next.badges).size).toBe(next.badges.length);
          p = next;
        }
        expect(load(JSON.stringify(p))).toEqual(p); // what we save, we can read again
      }),
      MANY,
    );
  });
});
