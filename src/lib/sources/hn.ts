import { z } from "zod";
import { commentToText } from "../text";
import { FOR_TEN_MINUTES, getJson } from "./get-json";
import type { Found } from "./types";

// Hacker News' own API can't search. This one, run by Algolia, is the search box on the site itself.
const SEARCH = "https://hn.algolia.com/api/v1/search";

const ResponseSchema = z.object({
  hits: z.array(
    z.object({
      objectID: z.string(),
      author: z.string().nullish(),
      comment_text: z.string().nullish(),
      created_at_i: z.number(),
    }),
  ),
});

/** The start of a year in seconds, which is how the API counts time. */
const startOf = (year: number) => Date.UTC(year, 0, 1) / 1000;

export function searchUrl(topic: string, year: number, count: number): string {
  const params = new URLSearchParams({
    query: topic,
    tags: "comment",
    hitsPerPage: String(count),
    numericFilters: `created_at_i>=${startOf(year)},created_at_i<${startOf(year + 1)}`,
  });
  return `${SEARCH}?${params}`;
}

/**
 * Finds comments about a topic, the same number for each year. Asking once for everything would mostly
 * return recent years, and then "opinion over time" would only show when people posted most.
 * If one year fails, the others are kept, and `note` says which one is missing.
 */
export async function searchHn(topic: string, { years = 6, perYear = 20, now = new Date() } = {}): Promise<Found> {
  const wanted = Array.from({ length: years }, (_, i) => now.getUTCFullYear() - i);
  const pages = await Promise.allSettled(
    wanted.map((year) => getJson(searchUrl(topic, year, perYear), ResponseSchema, FOR_TEN_MINUTES)),
  );
  const missing = wanted.filter((_, i) => pages[i].status === "rejected");
  const firstFailure = pages.find((page) => page.status === "rejected");
  if (firstFailure && missing.length === years) throw firstFailure.reason;

  const posts = pages.flatMap((page) =>
    page.status === "rejected"
      ? []
      : page.value.hits.map((hit) => ({
          id: `hn:${hit.objectID}`,
          source: "hn" as const,
          url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
          text: commentToText(hit.comment_text ?? ""),
          postedAt: new Date(hit.created_at_i * 1000).toISOString(),
          author: hit.author ?? "",
        })),
  );
  return { posts, note: missing.length ? `${missing.sort().join(", ")} missing` : undefined };
}
