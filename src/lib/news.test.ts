import { afterEach, describe, expect, it, vi } from "vitest";
import { getNews, pickNews, readDay } from "./news";
import { DEC_27, DEC_28 } from "./news.fixture";
import { isGoodLine, ourLine, writeLines } from "./news-lines";
import { isSerious } from "./news-tone";

afterEach(() => vi.unstubAllGlobals());

describe("reading a day", () => {
  const [cuba] = readDay(DEC_28);
  const day27 = readDay(DEC_27);

  it("turns the wiki code into a plain sentence", () => {
    expect(cuba.text).toBe("The United States launches an attack on Havana Harbor in Havana, Cuba, triggering widespread international concern and condemnation. One person is injured in the strikes.");
    expect(day27[2].text).toBe("The 5th Lancang–Mekong Cooperation Leaders' Meeting takes place in Guilin, China.");
    for (const { text } of [...readDay(DEC_28), ...day27]) expect(text).not.toMatch(/[[\]{}|]|''|https?:/);
  });
  it("finds the source, and names the paper the link goes to", () => {
    expect([cuba.url, cuba.source]).toEqual(["https://www.cnn.com/2026/12/28/politics/us-strike-cuba-trump-hnk", "CNN"]);
    expect(day27[1].source).toBe("Malay Mail"); // it says "AFP via Malay Mail"
  });
  it("knows the topic above each line", () => {
    expect(readDay(DEC_28).map((n) => n.story)).toEqual(["Operation Southern Spear", "Operation Southern Spear", expect.stringMatching(/^Six people/), "2024 Thai Senate election scandal"]);
  });
  it("finds nothing in an empty day", () => {
    expect(readDay("{{Current events|year=2026|month=12|day=29|top=yes}}\n\n<!-- All news items below this line -->\n*\n")).toEqual([]);
  });
  it("only follows secure links", () => {
    expect(readDay("'''Sports'''\n*Something quite harmless happened in a stadium today. [javascript:alert(1) (X)] [http://a.example (Y)]")).toEqual([]);
  });
});

describe("which news can have a joke", () => {
  it("is decided right for two real days", () => {
    const light = [...readDay(DEC_28), ...readDay(DEC_27)].filter((n) => !n.serious).map((n) => n.text.slice(0, 24));
    expect(light).toEqual(["The Maldivian government", "The 5th Lancang–Mekong C", "Serbians vote to elect a", "Student List candidate R", "The Haitian electoral co"]);
  });
  it.each([
    ["Politics and elections", "Police clear a sit-in in front of parliament."],
    ["Business and economy", "Over 30 flights are canceled as Hezbollah supporters block roads."],
    ["Science and technology", "Researchers describe a new virus found in bats."],
    ["Arts and culture", "A singer is arrested after a concert."],
    ["Disasters and accidents", "A bridge closes for a week."],
    ["Law and crime", "A new rule about parking starts in Ghent."],
  ])("never %s: %s", (section, text) => expect(isSerious(section, text)).toBe(true));
  it("looks at the topic above it too", () => {
    expect(isSerious("Politics and elections", "The two leaders meet in Geneva.")).toBe(false);
    expect(isSerious("Politics and elections", "The two leaders meet in Geneva.", "Yemeni civil war")).toBe(true);
  });
});

describe("picking", () => {
  const news = pickNews([readDay(DEC_28), readDay(DEC_27)], 6);
  it("takes one line for each story, and mixes serious with light", () => {
    expect(news.map((n) => n.serious)).toEqual([true, false, true, false, true, false]);
    expect(new Set(news.map((n) => n.story)).size).toBe(6);
  });
  it("starts with the newest day", () => expect(news[0].text).toContain("Havana"));
  it("fills up with the other kind when one runs out", () => {
    expect(pickNews([readDay(DEC_28)], 6)).toHaveLength(3);
    expect(pickNews([readDay(DEC_28), readDay(DEC_27)], 20)).toHaveLength(8);
  });
});

describe("the dry line", () => {
  it("fits the headline, and stays the same", () => {
    const text = "The Maldivian government reverses restrictions on Christmas and New Year celebrations at tourist resorts.";
    expect(["A very firm decision, until somebody looked at it.", "Please forget last week. They already have."]).toContain(ourLine(text));
    expect(ourLine(text)).toBe(ourLine(text));
  });
  it("never tells the same joke twice on one page", () => {
    const said = new Set<string>();
    const lines = Array.from({ length: 6 }, (_, i) => ourLine(`Candidates are approved for election number ${i}.`, "", said));
    expect(new Set(lines).size).toBe(6);
    expect(ourLine("Candidates are approved.", "", said)).not.toBe(""); // all used up: an old one is better than none
  });
  it("always has something to say", () => expect(ourLine("Something happens somewhere.")).not.toBe(""));

  const headline = "The 5th Lancang–Mekong Cooperation Leaders' Meeting takes place in Guilin, China.";
  it.each(["A meeting that could have been an email, but with flags.", "At least the snacks in Guilin are good.", "I would have sent a calendar invite."])("lets the AI say: %s", (line) => expect(isGoodLine(line, headline)).toBe(true));
  it.each([
    ["a new name", "Sources say that Bob ordered the buffet."],
    ["a new number", "All 412 delegates brought their own chair."],
    ["a quote", "“We love meetings”, said everyone."],
    ["a link", "More at https://example.org about this."],
    ["an emoji", "Meetings are my passion 🎉 honestly."],
    ["a death", "This meeting will be the death of me."],
    ["nothing", ""],
    ["a speech", "x".repeat(140)],
  ])("throws away an AI line with %s", (_, line) => expect(isGoodLine(line, headline)).toBe(false));

  it("keeps the good AI lines and drops the bad ones", async () => {
    const ask = vi.fn(async () => ({ lines: ["Never mind, said the calendar.", "Bob told me 99 things."] })) as never;
    expect(await writeLines(["A rule is reversed", "A meeting is held"], ask)).toEqual(["Never mind, said the calendar.", null]);
    expect(await writeLines([], ask)).toEqual([]);
  });
});

describe("the whole thing", () => {
  const web = (over: Record<string, () => Response> = {}) =>
    vi.fn(async (address: string) => {
      const url = new URL(address);
      const q = url.searchParams;
      const kind = url.host.startsWith("commons") ? "commons" : q.get("action")!;
      if (over[kind]) return over[kind]();
      if (kind === "parse") return Response.json({ parse: { wikitext: q.get("page")!.endsWith("28") ? DEC_28 : q.get("page")!.endsWith("27") ? DEC_27 : "" } });
      if (kind === "query")
        return Response.json({
          query: {
            normalized: [{ from: "cricket", to: "Cricket" }],
            pages: [{ title: "Guilin", pageimage: "Guilin.jpg" }, { title: "Christmas", pageimage: "Tree.jpg" }, { title: "Radomir Saičić", pageimage: "Face.jpg", categories: [{ title: "Category:Living people" }] }, { title: "Cuba", pageimage: "Flag_of_Cuba.svg" }, { title: "Cricket", pageimage: "Bat.jpg" }, { title: "Kurnool district", pageimage: "Fort.jpg", coordinates: [{}] }, { title: "Havana", pageimage: "Attack_on_Havana_1762.jpg", coordinates: [{}] }],
          },
        });
      const licences: Record<string, string> = { "Guilin.jpg": "CC BY 2.0", "Tree.jpg": "Fair use", "Bat.jpg": "Public domain", "Fort.jpg": "Public domain", "Attack_on_Havana_1762.jpg": "Public domain" };
      return Response.json({ query: { pages: q.get("titles")!.split("|").map((title) => ({ title, imageinfo: [{ thumburl: `https://upload.wikimedia.org/wikipedia/commons/${title.slice(5)}`, extmetadata: { Artist: { value: '<a href="x">Ann &amp; Co</a>' }, LicenseShortName: { value: licences[title.slice(5)] } } }] })) } });
    });
  const now = new Date("2026-12-28T12:00:00Z");

  it("gives light news a line and serious news none", async () => {
    vi.stubGlobal("fetch", web());
    for (const n of await getNews(8, { now })) expect(n.line === null).toBe(n.serious);
  });
  it("only shows free photos, and never of a living person or a flag", async () => {
    vi.stubGlobal("fetch", web());
    const news = await getNews(8, { now });
    expect(news.flatMap((n) => (n.photo ? [n.photo.src.split("/").at(-1)] : [])).sort()).toEqual(["Fort.jpg", "Guilin.jpg"]);
    expect(news.find((n) => n.photo?.src.endsWith("Guilin.jpg"))!.photo).toEqual({ src: "https://upload.wikimedia.org/wikipedia/commons/Guilin.jpg", page: "https://commons.wikimedia.org/wiki/File:Guilin.jpg", by: "Ann & Co", licence: "CC BY 2.0", licencePage: "https://creativecommons.org/licenses/by/2.0/" });
  });
  it("shows a place above serious news, never a thing or another event", async () => {
    vi.stubGlobal("fetch", web());
    const news = await getNews(8, { now });
    const photoOf = (start: string) => news.find((n) => n.text.startsWith(start))!.photo?.src.split("/").at(-1);
    expect(photoOf("Six people are killed and ten")).toBe("Fort.jpg"); // not the cricket bat
    expect(photoOf("The United States launches")).toBeUndefined(); // the photo is of another attack
  });
  it("still works without photos, without the AI, and with a day missing", async () => {
    vi.stubGlobal("fetch", web({ query: () => new Response("", { status: 404 }) }));
    const news = await getNews(8, { now, write: async () => { throw new Error("busy"); } });
    expect(news.length).toBeGreaterThan(5);
    expect(news.every((n) => n.photo === null && (n.serious || n.line))).toBe(true);
    vi.stubGlobal("fetch", web({ parse: () => new Response("", { status: 404 }) }));
    expect(await getNews(8, { now })).toEqual([]);
  });
});
