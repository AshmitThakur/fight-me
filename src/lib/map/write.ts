import { z } from "zod";
import type { Ask } from "../ai/ask";
import { safeText, shorten } from "../text";
import type { Argument, Middle, Side, SortedPost } from "./types";

const MOST = 4; // arguments on each side
const MOST_POSTS = 45; // from each side, so the question stays small enough for the backup model

const SYSTEM = `You read posts from both sides of a debate and write down the arguments they make.

For each side, group the posts that make the same argument. At most ${MOST} groups for each side.
- title: the argument in 2 to 7 plain words, the way its supporters would say it
- summary: one sentence of at most 25 words that explains it. Its supporters should say "yes, that's my point".
- posts: the numbers of the posts that make this argument. Use each post once. Leave out posts that fit nowhere.
- best: the number of the post that says it best
Put the strongest argument first. Strong means a clear reason, something that can be checked, or a real answer to the other side. It doesn't mean popular, polite or well written.

middle: up to 2 things that posts from BOTH sides accept, with the numbers of posts from both sides. Only if it is really there. An empty list is a good answer.

Rules:
- Use only what is in the posts. Don't add facts, numbers or arguments of your own.
- Give both sides the same care, the same tone and the same length. Never say or hint who is right.
- Write about arguments, never about the people.`;

const Group = z.object({ title: z.string(), summary: z.string(), posts: z.array(z.number().int()), best: z.number().int() });
const Answer = z.object({ for: z.array(Group), against: z.array(Group), middle: z.array(z.object({ title: z.string(), text: z.string(), posts: z.array(z.number().int()) })) });
export type Written = z.infer<typeof Answer>;

const line = (text: string, max: number) => shorten(safeText(text).trim().replace(/\s+/g, " ").replace(/\.$/, ""), max);

/**
 * Checks what the AI wrote against the posts it was given. A post can only support an argument on its own side, and only one.
 * An argument needs a real quote. A shared point needs somebody from both sides. What fails is dropped, not repaired.
 */
export function tidy(written: Written, numbered: Map<number, SortedPost>): { posts: SortedPost[]; args: Argument[]; middle: Middle[] } {
  const args: Argument[] = [];
  const place = new Map<string, number>();
  const first = new Set<string>(); // the posts whose quotes go on the cards

  for (const side of ["for", "against"] as Side[]) {
    let kept = 0;
    for (const group of written[side]) {
      if (kept === MOST) break;
      const title = line(group.title, 70);
      const summary = line(group.summary, 220);
      const mine = [...new Set([group.best, ...group.posts])].flatMap((n) => numbered.get(n) ?? []).filter((p) => p.stance === side && !place.has(p.id));
      const quoted = mine.find((p) => p.quote); // `best` is first in line
      if (!title || !summary || !quoted) continue;
      for (const post of mine) place.set(post.id, args.length);
      first.add(quoted.id);
      args.push({ side, title, summary });
      kept++;
    }
  }

  const middle = written.middle.slice(0, 2).flatMap((m) => {
    const from = [...new Set(m.posts)].flatMap((n) => numbered.get(n) ?? []);
    const both = from.some((p) => p.stance === "for") && from.some((p) => p.stance === "against");
    const title = line(m.title, 70);
    const text = line(m.text, 220);
    return both && title && text ? [{ title, text, posts: from.map((p) => p.id) }] : [];
  });

  const posts = [...numbered.values()].map((p) => ({ ...p, argument: place.get(p.id) ?? null }));
  posts.sort((a, b) => Number(first.has(b.id)) - Number(first.has(a.id))); // so the first post of an argument is the one to quote
  return { posts, args, middle };
}

/** Pipeline steps 6 to 8: group the same arguments, write them up, check them. */
export async function writeArguments(claim: string, sorted: SortedPost[], ask: Ask) {
  const numbered = new Map(sorted.map((p, i) => [i + 1, p]));
  const list = (side: Side) =>
    [...numbered]
      .filter(([, p]) => p.stance === side)
      .sort(([, a], [, b]) => Number(Boolean(b.quote)) - Number(Boolean(a.quote)))
      .slice(0, MOST_POSTS)
      .map(([n, p]) => ({ n, text: p.quote ?? shorten(p.text, 240) }));
  const input = { claim, for: list("for"), against: list("against") };
  const written = await ask({
    step: "write",
    strong: true,
    system: SYSTEM,
    input,
    schema: Answer,
    check: (answer) => {
      const { args } = tidy(answer, numbered);
      for (const side of ["for", "against"] as Side[]) if (input[side].length >= 3 && !args.some((a) => a.side === side)) return `nothing usable for "${side}"`;
      return null;
    },
  });
  return tidy(written, numbered);
}
