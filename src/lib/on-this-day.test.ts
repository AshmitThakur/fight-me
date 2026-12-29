import { afterEach, describe, expect, it, vi } from "vitest";
import { getOnThisDay, photoOf } from "./on-this-day";

const page = (title: string, extract?: string) => ({
  titles: { normalized: title },
  extract,
  content_urls: { desktop: { page: `https://en.wikipedia.org/wiki/${title.replaceAll(" ", "_")}` } },
});
const FEED = {
  selected: [
    { text: "The first cinema opened (poster pictured).", year: 1895, pages: [page("Paris", "A city."), page("Cinema", "In 1895, people paid to watch a train.")] },
    { text: "Netflix released its first interactive film.", year: 2018, pages: [page("Netflix", "A streaming service."), page("Bandersnatch", "A 2018 interactive film.")] },
    { text: "She was found in the woods.", year: 1950, pages: [page("Murder of somebody", "In 1950.")] },
    { text: "No article for this one.", year: 1900, pages: [] },
  ],
};
afterEach(() => vi.unstubAllGlobals());

describe("on this day", () => {
  it("links each event to the article about it, newest first", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(FEED)));
    const events = await getOnThisDay("12-28");
    expect(events.map((e) => [e.year, e.about])).toEqual([[2018, "Bandersnatch"], [1950, "Murder of somebody"], [1895, "Cinema"]]);
    expect(events[2].text).toBe("The first cinema opened.");
  });
  it("spots a heavy event by its article, even if the sentence hides it", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(FEED)));
    expect((await getOnThisDay("12-28")).filter((e) => e.heavy).map((e) => e.year)).toEqual([1950]);
  });
  it("tries the second address if the first one is gone", async () => {
    const fetch = vi.fn(async (url: string) => (url.includes("rest_v1") ? new Response("", { status: 404 }) : Response.json(FEED)));
    vi.stubGlobal("fetch", fetch);
    expect(await getOnThisDay("12-28")).toHaveLength(3);
  });
  it("refuses links that leave Wikipedia", async () => {
    const bad = structuredClone(FEED);
    bad.selected[0].pages[0].content_urls.desktop.page = "javascript:alert(1)";
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(bad)));
    await expect(getOnThisDay("12-28")).rejects.toThrow("shape we don't know");
  });
});

describe("the photo", () => {
  it("links to the page that names its maker", () => {
    const source = "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/First_cinema.jpg/330px-First_cinema.jpg?utm_source=x";
    expect(photoOf(source)).toEqual({ src: source, page: "https://commons.wikimedia.org/wiki/File:First_cinema.jpg" });
  });
  it.each([undefined, "https://upload.wikimedia.org/wikipedia/en/thumb/a/ab/Film_poster.jpg/330px-Film_poster.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Flag.svg/330px-Flag.svg.png", "https://evil.example/wikipedia/commons/thumb/a/ab/X.jpg/330px-X.jpg"])("leaves out %s", (source) => expect(photoOf(source)).toBeNull());
});
