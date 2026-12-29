import { z } from "zod";
import { isHeavy } from "./heavy";
import { getJson, POLITE } from "./sources/get-json";

// Two addresses for the same official feed. Wikipedia is moving its APIs around, so if one goes, the other is tried.
const FEEDS = ["https://en.wikipedia.org/api/rest_v1/feed", "https://api.wikimedia.org/feed/v1/wikipedia/en"];

const ResponseSchema = z.object({
  selected: z.array(
    z.object({
      text: z.string(),
      year: z.number(),
      pages: z.array(
        z.object({
          titles: z.object({ normalized: z.string() }),
          extract: z.string().optional(),
          thumbnail: z.object({ source: z.string() }).optional(),
          content_urls: z.object({ desktop: z.object({ page: z.string().startsWith("https://en.wikipedia.org/wiki/") }) }),
        }),
      ),
    }),
  ),
});
type Raw = z.infer<typeof ResponseSchema>["selected"][number];

export type Event = { year: number; text: string; about: string; url: string; heavy: boolean; photo: { src: string; page: string } | null };

/**
 * Each event links to a few articles, and nothing says which one is about the event itself. "Netflix" comes before
 * "Black Mirror: Bandersnatch". The right one nearly always mentions the year in its first lines, so we look for that.
 */
export function mainArticle({ pages, year }: Pick<Raw, "pages" | "year">) {
  return pages.find((p) => new RegExp(`\\b${Math.abs(year)}\\b`).test(p.extract ?? "")) ?? pages[0];
}

export function toEvent(raw: Raw): Event | null {
  const article = mainArticle(raw);
  if (!article) return null; // nothing to link to, so no receipt, so we leave it out
  const { normalized: about } = article.titles;
  return {
    year: raw.year,
    text: raw.text.replace(/\s*\((?:[^()]* )?(?:pictured|shown|depicted)\)/gi, ""), // we don't show the picture
    about,
    url: article.content_urls.desktop.page,
    photo: photoOf(article.thumbnail?.source),
    heavy: isHeavy(raw.text, ...raw.pages.map((p) => p.titles.normalized)),
  };
}

/**
 * The picture Wikipedia shows with the article, if it is a photo from Commons. Those are free to use. Pictures that
 * only Wikipedia itself may use have another address, and end up as null.
 */
export function photoOf(source: string | undefined): Event["photo"] {
  const file = source?.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/.\/..\/([^/?]+\.jpe?g)\/\d+px-/i)?.[1];
  return source && file ? { src: source, page: `https://commons.wikimedia.org/wiki/File:${file}` } : null;
}

/** What happened on a day like "12-28", newest first. Picked by Wikipedia's editors, not by us. */
export async function getOnThisDay(day: string): Promise<Event[]> {
  const path = `onthisday/selected/${day.replace("-", "/")}`;
  const init = { ...POLITE, next: { revalidate: 86_400 } };
  const { selected } = await getJson(`${FEEDS[0]}/${path}`, ResponseSchema, init).catch(() => getJson(`${FEEDS[1]}/${path}`, ResponseSchema, init));
  return selected.flatMap((raw) => toEvent(raw) ?? []).sort((a, b) => b.year - a.year);
}
