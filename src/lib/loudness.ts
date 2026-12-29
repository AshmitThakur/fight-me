import { z } from "zod";
import { ON_COMPASS } from "./debates";
import { getJson } from "./sources/get-json";

const CountSchema = z.object({ nbHits: z.number() });
const YEAR = 365 * 24 * 60 * 60;

export type Loudness = { counts: Record<string, number>; live: boolean };

/**
 * How many Hacker News comments each debate got in the last year. Asked once a day.
 * If one count fails, we use the saved ones for all of them, so we never compare numbers from different days.
 */
export async function getLoudness(now = new Date()): Promise<Loudness> {
  const today = Math.floor(now.getTime() / 86_400_000) * 86_400; // the same address all day, so the answer can be reused
  try {
    const counts = await Promise.all(
      ON_COMPASS.map(async ({ slug, topic }) => {
        const params = new URLSearchParams({ query: topic, tags: "comment", hitsPerPage: "0", numericFilters: `created_at_i>=${today - YEAR}` });
        const { nbHits } = await getJson(`https://hn.algolia.com/api/v1/search?${params}`, CountSchema, { next: { revalidate: 86_400 } });
        return [slug, nbHits] as const;
      }),
    );
    return { counts: Object.fromEntries(counts), live: true };
  } catch {
    return { counts: Object.fromEntries(ON_COMPASS.map((d) => [d.slug, d.compass.comments])), live: false };
  }
}
