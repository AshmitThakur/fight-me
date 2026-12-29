import { z } from "zod";
import { isHeavy } from "./heavy";
import { FOR_TEN_MINUTES, getJson } from "./sources/get-json";

export type Fight = { id: string; title: string; site: "Hacker News" | "Lemmy"; url: string; comments: number; likes: number; postedAt: string; heavy: boolean };
/** `fights` are fine to joke about. `serious` threads are about war, deaths or disasters, and are only listed. */
export type RightNow = { fights: Fight[]; serious: Fight[]; missing: string[] };

const HnSchema = z.object({
  hits: z.array(z.object({ objectID: z.string().regex(/^\d+$/), title: z.string(), points: z.number().nullable(), num_comments: z.number().nullable(), created_at_i: z.number() })),
});

async function fromHackerNews(): Promise<Fight[]> {
  const { hits } = await getJson("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=50", HnSchema, FOR_TEN_MINUTES);
  return hits
    .filter(({ title }) => !/^(ask|show|tell|launch) hn\b/i.test(title)) // "What are you building?" gets many comments, but nobody is fighting
    .map((h) => ({
      id: `hn:${h.objectID}`,
      title: h.title,
      site: "Hacker News",
      url: `https://news.ycombinator.com/item?id=${h.objectID}`,
      comments: h.num_comments ?? 0,
      likes: h.points ?? 0,
      postedAt: new Date(h.created_at_i * 1000).toISOString(),
      heavy: isHeavy(h.title),
    }));
}

const LemmySchema = z.object({
  posts: z.array(
    z.object({
      post: z.object({ id: z.number(), name: z.string(), nsfw: z.boolean(), removed: z.boolean(), deleted: z.boolean() }),
      community: z.object({ name: z.string(), nsfw: z.boolean() }),
      counts: z.object({ comments: z.number(), score: z.number(), published: z.string() }),
    }),
  ),
});
const JUST_PICTURES = /meme|shitpost|pics|comic|funny|art$/i; // the title makes no sense without the picture

async function fromLemmy(): Promise<Fight[]> {
  const { posts } = await getJson("https://lemmy.world/api/v3/post/list?sort=Active&type_=All&limit=50", LemmySchema, FOR_TEN_MINUTES);
  return posts
    .filter(({ post, community }) => !post.nsfw && !post.removed && !post.deleted && !community.nsfw && !JUST_PICTURES.test(community.name))
    .filter(({ counts }) => !Number.isNaN(Date.parse(counts.published)))
    .map(({ post, counts }) => ({
      id: `lemmy:${post.id}`,
      title: post.name,
      site: "Lemmy",
      url: `https://lemmy.world/post/${post.id}`,
      comments: counts.comments,
      likes: counts.score,
      postedAt: new Date(counts.published).toISOString(),
      heavy: isHeavy(post.name),
    }));
}

/** Comments out of comments plus likes. When people like something they tap once. When they disagree, they type. */
export const yapShare = ({ comments, likes }: Pick<Fight, "comments" | "likes">) => comments / (comments + Math.max(likes, 0) || 1);

const ENOUGH_COMMENTS = 40; // with 3 comments and 2 likes, the share means nothing
const LOUD = 0.25; // below one comment for every three likes, people mostly agree
const RUDE = /\b(fuck\w*|shit\w*|cunt\w*|bitch\w*|moron\w*|idiot\w*)\b/i; // these are front page headlines, so keep them clean

/** The threads where people type more than they like. */
export function pickFights(all: Fight[], count: number): Fight[] {
  const titles = new Set<string>();
  return all
    .filter((f) => f.comments >= ENOUGH_COMMENTS && yapShare(f) >= LOUD && !RUDE.test(f.title))
    .sort((a, b) => yapShare(b) - yapShare(a))
    .filter((f) => !titles.has(f.title.toLowerCase()) && titles.add(f.title.toLowerCase()))
    .slice(0, count);
}

/** Everything for the "Right now" page. A site that fails is named, and the others still show. */
export async function getRightNow(count = 12): Promise<RightNow> {
  const [hn, lemmy] = await Promise.allSettled([fromHackerNews(), fromLemmy()]);
  const good = <T,>(r: PromiseSettledResult<T[]>) => (r.status === "fulfilled" ? r.value : []);
  const threads = [...good(hn), ...good(lemmy)];
  return {
    fights: pickFights(threads.filter((f) => !f.heavy), count),
    serious: pickFights(threads.filter((f) => f.heavy), 5),
    missing: [hn.status, lemmy.status].flatMap((s, i) => (s === "rejected" ? [["Hacker News", "Lemmy"][i]] : [])),
  };
}

export function timeAgo(iso: string, now = Date.now()): string {
  const hours = Math.max(1, Math.round((now - Date.parse(iso)) / 3_600_000));
  if (hours < 48) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  return `${Math.round(hours / 24)} days ago`;
}
