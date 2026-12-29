/** The sites we read. All three have an official, open API. */
export type Source = "hn" | "bluesky" | "lemmy";

export const SOURCE_NAMES: Record<Source, string> = { hn: "Hacker News", bluesky: "Bluesky", lemmy: "Lemmy" };

/** A public post, as the rest of the app sees it. There is no author on purpose: we never profile anyone. */
export type Post = {
  id: string; // "hn:46448807", "lemmy:2954369" or "bsky:<account id>/<post id>"
  source: Source;
  url: string; // the real post, so every claim can be checked
  text: string;
  postedAt: string; // ISO date
};

/**
 * A post straight from a source. The author is only here so `clean` can stop one loud person
 * from filling the map. `clean` throws it away, and it is never saved, shown or sent to an AI.
 */
export type RawPost = Post & { author: string };

/** What a search returns. `note` says what is missing when only part of it worked. */
export type Found = { posts: RawPost[]; note?: string };
