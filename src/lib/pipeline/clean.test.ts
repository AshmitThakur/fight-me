import { describe, expect, it } from "vitest";
import type { RawPost } from "../sources/types";
import { clean } from "./clean";

let n = 0;
const post = (over: Partial<RawPost> = {}): RawPost => ({
  id: `hn:${++n}`,
  source: "hn",
  url: "https://news.ycombinator.com/item?id=1",
  text: `Reactors take far too long to build these days, number ${n}.`,
  postedAt: "2026-01-01T00:00:00Z",
  author: `person-${n}`,
  ...over,
});

const TOPIC = "nuclear reactors";
const texts = (posts: RawPost[]) => clean(posts, "reactors").posts;

describe("clean", () => {
  it("never lets the author through", () => {
    expect(texts([post({ author: "loud-person" })])[0]).not.toHaveProperty("author");
  });

  it("keeps at most two posts by one person", () => {
    const loud = ["Reactors are slow to build and always late.", "My town got jobs from the reactors down the road.", "Reactors need water, and summers are getting dry.", "Who pays when old reactors are taken apart?"];
    const { posts, dropped } = clean(loud.map((text) => post({ text, author: "loud-person" })), "reactors");
    expect(posts).toHaveLength(2);
    expect(dropped.samePerson).toBe(2);
  });

  it("counts a copied post once, even with a word or two changed", () => {
    const text = "Reactors take far too long to build and by the time they open the money is gone";
    const { posts, dropped } = clean(
      [post({ text }), post({ text: `${text}!! https://a.example/x` }), post({ text: text.replace("is gone", "has gone") })],
      "reactors",
    );
    expect(posts).toHaveLength(1);
    expect(dropped.copies).toBe(2);
  });

  it("says how many it dropped, and why", () => {
    const { dropped } = clean([post({ text: "lol same" }), post({ text: "I just want to talk about my new bicycle today, sorry." })], TOPIC);
    expect(dropped).toEqual({ short: 1, offTopic: 1, copies: 0, samePerson: 0, adult: 0 });
  });

  it.each(["If you're cumming to her you should be tipping her too", "Tipping gets you free nudes on my page, link below!"])("leaves out sexual posts nobody asked for: %s", (text) => {
    expect(clean([post({ text })], "tipping")).toMatchObject({ posts: [], dropped: { adult: 1 } });
  });
  it.each(["She graduated summa cum laude and still lives off tipping.", "Tipping in Essex and Sussex is a sensitive document."])("keeps innocent ones: %s", (text) => {
    expect(clean([post({ text })], "tipping").posts).toHaveLength(1);
  });
  it("keeps them when the topic itself is about it", () => {
    expect(clean([post({ text: "A porn ban only moves people to worse websites." })], "porn ban").posts).toHaveLength(1);
  });

  it("cuts very long posts to what the database accepts", () => {
    expect(texts([post({ text: "reactors ".repeat(600) })])[0].text.length).toBeLessThanOrEqual(700);
  });
});
