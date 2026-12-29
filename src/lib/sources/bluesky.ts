import { z } from "zod";
import { isRealDate } from "../text";
import { FOR_TEN_MINUTES, getJson, SourceError } from "./get-json";
import type { Found, RawPost } from "./types";

const OPEN = "https://api.bsky.app/xrpc"; // answers without a login, for now
const LOGGED_IN = "https://bsky.social/xrpc";

const Labels = z.array(z.object({ val: z.string() })).default([]);

const ResponseSchema = z.object({
  posts: z.array(
    z.object({
      uri: z.string(),
      author: z.object({ did: z.string(), labels: Labels }),
      record: z.object({ text: z.string().default(""), createdAt: z.string() }),
      labels: Labels,
    }),
  ),
});

const SessionSchema = z.object({ accessJwt: z.string() });

/** People can ask Bluesky not to show their posts to visitors who aren't signed in. We are one, so we skip them. */
const OPTED_OUT = "!no-unauthenticated";
const NOT_FOR_US = new Set(["porn", "sexual", "nudity", "graphic-media", "!hide", "!warn"]);
const BOT = "bot"; // accounts say this about themselves. They mostly post headlines, and we want people

export function toRawPosts(data: z.infer<typeof ResponseSchema>): RawPost[] {
  return data.posts
    .filter((post) => !post.author.labels.some((label) => label.val === OPTED_OUT || label.val === BOT))
    .filter((post) => !post.labels.some((label) => NOT_FOR_US.has(label.val)))
    .filter((post) => isRealDate(post.record.createdAt))
    .map((post) => {
      const key = post.uri.split("/").pop();
      return {
        id: `bsky:${post.author.did}/${key}`,
        source: "bluesky" as const,
        url: `https://bsky.app/profile/${post.author.did}/post/${key}`,
        text: post.record.text.trim(),
        postedAt: new Date(post.record.createdAt).toISOString(),
        author: post.author.did,
      };
    });
}

/** Signs in with an app password, which can be cancelled at any time without touching the real one. */
async function signIn(): Promise<string | null> {
  const identifier = process.env.BLUESKY_HANDLE;
  const password = process.env.BLUESKY_APP_PASSWORD;
  if (!identifier || !password) return null;
  const session = await getJson(`${LOGGED_IN}/com.atproto.server.createSession`, SessionSchema, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });
  return session.accessJwt;
}

/**
 * Finds the top posts about a topic. It asks without a login first. Some developers report that Bluesky
 * refuses cloud servers, so if it says no and an app password is set, it signs in and asks again.
 */
export async function searchBluesky(topic: string, { count = 100 } = {}): Promise<Found> {
  const query = `app.bsky.feed.searchPosts?${new URLSearchParams({ q: topic, sort: "top", lang: "en", limit: String(count) })}`;
  try {
    return { posts: toRawPosts(await getJson(`${OPEN}/${query}`, ResponseSchema, FOR_TEN_MINUTES)) };
  } catch (err) {
    const refused = err instanceof SourceError && (err.status === 401 || err.status === 403);
    const token = refused ? await signIn() : null;
    if (!token) throw err;
    const headers = { Authorization: `Bearer ${token}` };
    return { posts: toRawPosts(await getJson(`${LOGGED_IN}/${query}`, ResponseSchema, { ...FOR_TEN_MINUTES, headers })) };
  }
}
