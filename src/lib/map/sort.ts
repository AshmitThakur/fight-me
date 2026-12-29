import { createHash } from "node:crypto";
import { z } from "zod";
import { AskError, type Ask } from "../ai/ask";
import type { Post } from "../sources/types";
import { safeText, shorten } from "../text";
import { findQuote } from "./quote";
import type { SortedPost, Stance } from "./types";

const BATCH = 20; // more posts at once is cheaper, but the AI starts to mix them up
const AT_ONCE = 3; // the free plans count requests per minute
const TRICKS = ["receipt", "bus", "goalposts", "straw", "slope", "professor", "nothing"] as const;

const SYSTEM = `You sort public posts by what they say about one claim.

stance:
- "for": the writer agrees with the claim
- "against": the writer disagrees with the claim
- "mixed": the writer sees both sides, or agrees only under a condition
- "none": the writer takes no side. Honest questions, headlines, jokes without a position, and posts about something else.
These are easy to get wrong:
- A question can take a side. "Would you expect a school not to do something that helps?" is for it. "Which schools do this?" is "none".
- Reporting what somebody else wants is "none", unless the writer says what they think of it. A list of a politician's plans is "none".
- Saying that it worked or failed somewhere is a side, if the writer uses it as a reason. A plain fact about where it exists is "none".
- Agreeing with a much weaker or much stronger version is "mixed", unless the writer clearly wants this one too.
Judge only what the text says about this claim. Don't guess from tone, or from what people like this writer usually think. An angry post isn't automatically "against". With sarcasm, go by what the writer means. If you can't tell, use "none".

quote: the part of the post that shows the stance best, copied letter by letter, 40 to 220 characters, in one piece. Don't fix mistakes and don't join two parts. Empty if the stance is "none".

trick: one clear mistake in the argument, or "nothing". Most posts have "nothing". Hold both sides to exactly the same standard.
- "receipt": a big factual claim with no source at all
- "bus": changes the subject to something else that is bad ("what about...")
- "goalposts": asks for something new after getting what was asked for
- "straw": argues against something nobody said
- "slope": one small step leads to disaster, with no reason given
- "professor": corrects a detail and ignores the point
trickWhy: one short, polite sentence about the argument, never about the writer. Empty if "nothing".

Return every post exactly once, with its number n.`;

const Answer = z.object({
  posts: z.array(z.object({ n: z.number().int(), stance: z.enum(["for", "against", "mixed", "none"]), quote: z.string(), trick: z.enum(TRICKS), trickWhy: z.string() })),
});

/** A short code for the instructions. It changes when they do, so an old score can't pass for a new one. */
export const PROMPT_ID = createHash("sha256").update(`${BATCH} ${SYSTEM}`).digest("hex").slice(0, 8);

export type Tally = { for: number; against: number; mixed: number; none: number; done: number; total: number };

/** One batch. The AI sees the text and a number. It doesn't see who wrote it or on which site, so it can't judge by that. */
export async function sortBatch(claim: string, posts: Post[], ask: Ask): Promise<SortedPost[]> {
  const input = { claim, posts: posts.map((p, i) => ({ n: i + 1, text: p.text })) };
  const answer = await ask({
    step: "sort",
    system: SYSTEM,
    input,
    schema: Answer,
    check: (a) => (new Set(a.posts.map((p) => p.n).filter((n) => n >= 1 && n <= posts.length)).size < posts.length * 0.8 ? "skipped too many posts" : null),
  });
  const byNumber = new Map(answer.posts.map((p) => [p.n, p]));
  return posts.flatMap((post, i) => {
    const said = byNumber.get(i + 1);
    if (!said) return [];
    const quote = said.stance === "none" ? null : findQuote(post.text, said.quote);
    const why = said.trickWhy.trim();
    const trick = said.trick !== "nothing" && quote && why ? { kind: said.trick, why: shorten(safeText(why), 200) } : null; // no quote, no accusation
    return [{ ...post, stance: said.stance, quote, trick, argument: null }];
  });
}

/** Pipeline step 5. A batch that fails is left out and counted. If most of them fail, the map isn't worth making. */
export async function sortPosts(claim: string, posts: Post[], ask: Ask, onProgress?: (tally: Tally) => void): Promise<{ posts: SortedPost[]; lost: number }> {
  const batches = Array.from({ length: Math.ceil(posts.length / BATCH) }, (_, i) => posts.slice(i * BATCH, (i + 1) * BATCH));
  const results: SortedPost[][] = [];
  let lost = 0;
  let next = 0;
  let lastError: unknown;

  async function worker() {
    while (next < batches.length) {
      const i = next++;
      try {
        results[i] = await sortBatch(claim, batches[i], ask);
        lost += batches[i].length - results[i].length;
      } catch (err) {
        if (err instanceof AskError && (err.reason === "stopped" || err.reason === "no key")) throw err;
        lastError = err;
        lost += batches[i].length;
      }
      onProgress?.(count(results.flat(), posts.length, lost));
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  const sorted = results.flat();
  if (sorted.length < posts.length / 2) throw lastError ?? new AskError("failed", "too few posts were sorted");
  return { posts: sorted, lost };
}

function count(sorted: SortedPost[], total: number, lost: number): Tally {
  const n = (stance: Stance) => sorted.filter((p) => p.stance === stance).length;
  return { for: n("for"), against: n("against"), mixed: n("mixed"), none: n("none"), done: sorted.length + lost, total };
}
