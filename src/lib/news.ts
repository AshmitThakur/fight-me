import { z } from "zod";
import { ourLine } from "./news-lines";
import { isSerious } from "./news-tone";
import { commonsPage, licenceUrl } from "./photos";
import { getJson, POLITE } from "./sources/get-json";

/**
 * The news on the home page. It comes from Wikipedia's "Current events", where editors write one plain sentence for
 * each story and add a link to a newspaper. So we never write a headline ourselves, and every story has a source.
 */
export type NewsPhoto = { src: string; page: string; by: string; licence: string; licencePage: string | null };
export type News = { text: string; url: string; source: string; section: string; serious: boolean; line: string | null; photo: NewsPhoto | null };
type Found = Omit<News, "line" | "photo" | "serious"> & { story: string; articles: string[]; serious: boolean };

const DAYS = 4; // the page for today can still be empty
const MONTHS = "January February March April May June July August September October November December".split(" ");
const HALF_HOUR = { ...POLITE, next: { revalidate: 1800 } };

/** "[[Prime Minister of India|prime minister]]" reads as "prime minister". */
const plain = (wiki: string) =>
  wiki
    .replace(/<!--[^]*?-->|<ref[^]*?<\/ref>|\{\{[^{}]*\}\}/g, "")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g, "$1")
    .replace(/\[https?:[^\]]*\]/g, "")
    .replace(/'{2,}/g, "")
    .replace(/\s+/g, " ")
    .trim();

const SOURCE = /\[(https:\/\/[^\s\]]+)\s+\(([^\]]*)\)\]/; // [https://… (Reuters)]

/** Reads one day. The page is a tree of bullet points: "**" belongs to the "*" above it, and a line with a source is a story. */
export function readDay(wikitext: string): Found[] {
  const found: Found[] = [];
  let section = "";
  let above: string[] = []; // the topics this line sits under
  for (const line of wikitext.split("\n")) {
    const heading = line.match(/^'''(.+?)'''/)?.[1];
    if (heading) {
      section = plain(heading);
      above = [];
      continue;
    }
    const [, stars, rest] = line.match(/^(\*+)\s*(.+)/) ?? [];
    if (!rest) continue;
    above = above.slice(0, stars.length - 1);
    const source = rest.match(SOURCE);
    if (!source) {
      above[stars.length - 1] = rest;
      continue;
    }
    const text = plain(rest);
    if (text.length < 30) continue;
    const topics = above.filter(Boolean);
    found.push({
      text,
      url: source[1],
      source: plain(source[2]).replace(/^\w+ via /, ""), // "AFP via Malay Mail": the link goes to the Malay Mail
      section,
      story: plain(topics[0] ?? text),
      articles: [...new Set([rest, ...topics.toReversed()].flatMap((t) => [...t.matchAll(/\[\[([^\]|#]+)/g)].map((m) => m[1].trim())))],
      serious: isSerious(section, text, ...topics.map(plain)),
    });
  }
  return found;
}

/** One story for each topic, or a single war would fill the whole list. The newest day comes first. */
export function pickNews(days: Found[][], count: number): Found[] {
  const seen = new Set<string>();
  const all = days.flat().filter((n) => !seen.has(n.story) && seen.add(n.story));
  const light = all.filter((n) => !n.serious);
  const serious = all.filter((n) => n.serious);
  const wanted = Math.max(Math.floor(count / 2), count - light.length);
  const picked = [serious.slice(0, wanted), light.slice(0, count - Math.min(wanted, serious.length))];
  // One of each in turn, starting with a serious one: that is usually the biggest story.
  return Array.from({ length: count }, (_, i) => picked.map((list) => list[i])).flat().filter((n) => n !== undefined);
}

const PageSchema = z.object({ parse: z.object({ wikitext: z.string() }) });
const wikipedia = (params: Record<string, string>, host = "en.wikipedia.org") => `https://${host}/w/api.php?${new URLSearchParams({ ...params, format: "json", formatversion: "2" })}`;

async function getDay(date: Date): Promise<Found[]> {
  const page = `Portal:Current events/${date.getUTCFullYear()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
  return readDay((await getJson(wikipedia({ action: "parse", page, prop: "wikitext" }), PageSchema, HALF_HOUR)).parse.wikitext);
}

const ImagesSchema = z.object({
  query: z.object({
    normalized: z.array(z.object({ from: z.string(), to: z.string() })).default([]),
    redirects: z.array(z.object({ from: z.string(), to: z.string() })).default([]),
    pages: z.array(z.object({ title: z.string(), pageimage: z.string().optional(), categories: z.array(z.unknown()).optional(), coordinates: z.array(z.unknown()).optional() })),
  }),
});
const CommonsSchema = z.object({
  query: z.object({
    pages: z.array(
      z.object({
        title: z.string(),
        imageinfo: z.array(z.object({ thumburl: z.string(), extmetadata: z.object({ Artist: z.object({ value: z.string() }).optional(), LicenseShortName: z.object({ value: z.string() }) }) })).optional(),
      }),
    ),
  }),
});

const nameOf = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").replace(/^File:.*?(?:derivative work:|:)\s*/i, "").trim().slice(0, 60);

/** Photos of one event must not end up above another. The file name is the only hint, so in doubt there is no photo. */
const ANOTHER_EVENT = /war|fire|attack|strike|bomb|explo|blast|missile|rocket|drone|soldier|army|troop|milit|brigade|alpha|protest|riot|ruin|destr|damage|crash|wreck|victim|funeral|massacre|battle|smoke/i;

/**
 * A free photo for each story, from the articles it links to. Never of somebody who is alive: the photo could end up
 * above a joke, or make somebody look guilty. Drawings, flags and maps are left out too. A serious story only gets a
 * photo of a place in it: on its first day online, a story about Yemen got a picture of Gaza.
 */
async function findPhotos(news: Found[]): Promise<Map<Found, NewsPhoto>> {
  const wanted = news.map((n) => n.articles.slice(0, 6));
  const titles = [...new Set(wanted.flat())].slice(0, 50);
  if (!titles.length) return new Map();
  const { query } = await getJson(wikipedia({ action: "query", prop: "pageimages|categories|coordinates", piprop: "name", pilicense: "free", pilimit: "50", colimit: "50", clcategories: "Category:Living people", cllimit: "50", redirects: "1", titles: titles.join("|") }), ImagesSchema, HALF_HOUR);
  const files = new Map(query.pages.flatMap((p) => (p.pageimage && !p.categories && /\.jpe?g$/i.test(p.pageimage) && !ANOTHER_EVENT.test(p.pageimage) ? [[p.title, { name: p.pageimage, place: p.coordinates !== undefined }] as const] : [])));
  const follow = (title: string) => [query.normalized, query.redirects].reduce((t, moves) => moves.find((m) => m.from === t)?.to ?? t, title[0].toUpperCase() + title.slice(1));

  const used = new Set<string>();
  const choice = new Map<Found, string>();
  for (const [i, n] of news.entries()) {
    const file = wanted[i].map((title) => files.get(follow(title))).find((f) => f && !used.has(f.name) && (f.place || !n.serious))?.name;
    if (file) choice.set(n, (used.add(file), file));
  }
  if (!choice.size) return new Map();

  const commons = await getJson(wikipedia({ action: "query", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "960", iiextmetadatafilter: "Artist|LicenseShortName", titles: [...used].map((f) => `File:${f}`).join("|") }, "commons.wikimedia.org"), CommonsSchema, HALF_HOUR);
  const same = (name: string) => name.replace(/^File:/, "").replaceAll("_", " ");
  const photos = new Map(
    commons.query.pages.flatMap(({ title, imageinfo }) => {
      const info = imageinfo?.[0];
      if (!info || !/^(CC|Public domain|GODL)/.test(info.extmetadata.LicenseShortName.value)) return [];
      const licence = info.extmetadata.LicenseShortName.value;
      return [[same(title), { src: info.thumburl, page: commonsPage(same(title).replaceAll(" ", "_")), by: nameOf(info.extmetadata.Artist?.value ?? "") || "Unknown", licence, licencePage: licenceUrl(licence) }] as const];
    }),
  );
  return new Map([...choice].flatMap(([n, file]) => (photos.has(same(file)) ? [[n, photos.get(same(file))!] as const] : [])));
}

/** Everything for the news part of the page. A day, the photos or the AI can fail, and the rest still works. */
export async function getNews(count = 8, { now = new Date(), write = async (headlines: string[]): Promise<(string | null)[]> => headlines.map(() => null) } = {}): Promise<News[]> {
  const days = await Promise.allSettled(Array.from({ length: DAYS }, (_, i) => getDay(new Date(now.getTime() - i * 86_400_000))));
  const news = pickNews(days.map((d) => (d.status === "fulfilled" ? d.value : [])), count);
  const light = news.filter((n) => !n.serious);
  const [photos, lines] = await Promise.all([findPhotos(news).catch(() => new Map<Found, NewsPhoto>()), write(light.map((n) => n.text)).catch(() => [])]);
  const said = new Set<string>();
  return news.map((n) => ({
    text: n.text,
    url: n.url,
    source: n.source,
    section: n.section,
    serious: n.serious,
    line: n.serious ? null : (lines[light.indexOf(n)] ?? ourLine(n.text, n.section, said)),
    photo: photos.get(n) ?? null,
  }));
}
