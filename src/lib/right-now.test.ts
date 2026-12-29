import { afterEach, describe, expect, it, vi } from "vitest";
import { getRightNow, pickFights, timeAgo, yapShare, type Fight } from "./right-now";

const fight = (f: Partial<Fight>): Fight => ({ id: "x", title: "A thread", site: "Lemmy", url: "https://a.example", comments: 100, likes: 100, postedAt: "2026-12-28T00:00:00Z", heavy: false, ...f });
afterEach(() => vi.unstubAllGlobals());

describe("picking fights", () => {
  it("puts the thread where people type more than they like first", () => {
    const picked = pickFights([fight({ title: "Loved", comments: 200, likes: 1500 }), fight({ title: "Fairly calm", comments: 200, likes: 400 }), fight({ title: "Fought over", comments: 300, likes: 90 })], 5);
    expect(picked.map((f) => f.title)).toEqual(["Fought over", "Fairly calm"]);
  });
  it("skips tiny threads, rude titles and the same title twice", () => {
    const all = [fight({ title: "Tiny", comments: 3, likes: 1 }), fight({ title: "You are all idiots" }), fight({ title: "Same" }), fight({ title: "same" })];
    expect(pickFights(all, 5).map((f) => f.title)).toEqual(["Same"]);
  });
  it("copes with a score below zero", () => {
    expect(yapShare({ comments: 50, likes: -20 })).toBe(1);
    expect(yapShare({ comments: 0, likes: 0 })).toBe(0);
  });
});

describe("the whole page", () => {
  it("still shows one site when the others are down, and says which", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) =>
      url.includes("algolia")
        ? Response.json({ hits: [{ objectID: "7", title: "Tabs or spaces", points: 10, num_comments: 90, created_at_i: 1798400000 }, { objectID: "9", title: "A war begins", points: 10, num_comments: 90, created_at_i: 1798400000 }, { objectID: "8", title: "Ask HN: What are you building?", points: 10, num_comments: 90, created_at_i: 1798400000 }] })
        : new Response("", { status: 404 })));
    const { fights, serious, missing } = await getRightNow();
    expect(serious.map((f) => f.title)).toEqual(["A war begins"]);
    expect(fights.map((f) => f.url)).toEqual(["https://news.ycombinator.com/item?id=7"]);
    expect(missing).toEqual(["Lemmy"]);
  });
});

it("says how old a thread is", () => {
  const now = Date.parse("2026-12-28T12:00:00Z");
  expect(timeAgo("2026-12-28T11:50:00Z", now)).toBe("1 hour ago");
  expect(timeAgo("2026-12-27T17:00:00Z", now)).toBe("19 hours ago");
  expect(timeAgo("2026-12-25T12:00:00Z", now)).toBe("3 days ago");
});
