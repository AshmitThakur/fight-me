import { z } from "zod";
import { isRealDate, markdownToText } from "../text";
import { FOR_TEN_MINUTES, getJson } from "./get-json";
import type { Found } from "./types";

// Lemmy is an open network that works like Reddit. This is its biggest server, and its search needs no login.
const SITE = "https://lemmy.world";

const ResponseSchema = z.object({
  comments: z.array(
    z.object({
      comment: z.object({
        id: z.number(),
        content: z.string(),
        published: z.string(),
        removed: z.boolean(),
        deleted: z.boolean(),
      }),
      creator: z.object({ actor_id: z.string(), bot_account: z.boolean() }),
      post: z.object({ nsfw: z.boolean() }),
    }),
  ),
});

/** Finds the top comments about a topic. Bots, removed comments and adult threads are skipped. */
export async function searchLemmy(topic: string, { count = 50 } = {}): Promise<Found> {
  const params = new URLSearchParams({ q: topic, type_: "Comments", sort: "TopAll", listing_type: "All", limit: String(count) });
  const { comments } = await getJson(`${SITE}/api/v3/search?${params}`, ResponseSchema, FOR_TEN_MINUTES);

  return {
    posts: comments
      .filter(({ comment, creator, post }) => !comment.removed && !comment.deleted && !creator.bot_account && !post.nsfw)
      .filter(({ comment }) => isRealDate(comment.published))
      .map(({ comment, creator }) => ({
        id: `lemmy:${comment.id}`,
        source: "lemmy" as const,
        // The data also has the comment's address on its home server. Anyone can run a server and put any
        // address there, so we build our own link instead of trusting theirs.
        url: `${SITE}/comment/${comment.id}`,
        text: markdownToText(comment.content),
        postedAt: new Date(comment.published).toISOString(),
        author: creator.actor_id,
      })),
  };
}
