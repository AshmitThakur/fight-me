import { searchBluesky } from "../sources/bluesky";
import { searchHn } from "../sources/hn";
import { searchLemmy } from "../sources/lemmy";
import type { Found, Post, Source } from "../sources/types";
import { clean, type Dropped } from "./clean";

/** How one source did. Shown on the page, so a missing source is never hidden. */
export type SourceReport = { source: Source; found: number; ms: number; problem: string | null; note?: string };

const SEARCHES: [Source, (topic: string) => Promise<Found>][] = [
  ["bluesky", searchBluesky],
  ["hn", searchHn],
  ["lemmy", searchLemmy],
];

/** Pipeline steps 3 and 4. Asks every source at once. If one fails, the others still count. */
export async function fetchPosts(topic: string): Promise<{ posts: Post[]; reports: SourceReport[]; dropped: Dropped }> {
  const results = await Promise.all(
    SEARCHES.map(async ([source, search]) => {
      const started = Date.now();
      try {
        const { posts, note } = await search(topic);
        return { posts, report: { source, found: posts.length, ms: Date.now() - started, problem: null, note } };
      } catch (err) {
        const problem = err instanceof Error ? err.message : "failed";
        return { posts: [], report: { source, found: 0, ms: Date.now() - started, problem } };
      }
    }),
  );
  return { ...clean(results.flatMap((r) => r.posts), topic), reports: results.map((r) => r.report) };
}
