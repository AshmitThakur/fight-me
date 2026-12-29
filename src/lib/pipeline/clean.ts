import type { Post, RawPost } from "../sources/types";
import { safeText } from "../text";
import { isAdult } from "./adult";
import { overlap, phrases } from "./copies";
import { findTopic, partAbout } from "./relevance";

const MIN_LENGTH = 40; // "lol same" has no argument in it
const MAX_LENGTH = 700; // enough for an argument, and 20 of them fit in one question to the AI
const MAX_PER_PERSON = 2;
const COPY = 0.6; // people change a word or two in a copied post, so it doesn't have to match exactly

/** How many posts were left out, and why. Shown on the page, so nothing disappears quietly. */
export type Dropped = { short: number; offTopic: number; copies: number; samePerson: number; adult: number };

/**
 * Pipeline step 4. Drops posts that say too little, are about something else, are sexual, are copies, or are a third
 * one by the same person. This is the last place that knows who wrote something: what comes out has no author.
 */
export function clean(posts: RawPost[], topic: string): { posts: Post[]; dropped: Dropped } {
  const dropped: Dropped = { short: 0, offTopic: 0, copies: 0, samePerson: 0, adult: 0 };
  const noAdult = !isAdult(topic); // somebody who asks about it wants to read the arguments about it
  const seen: Set<string>[] = [];
  const perPerson = new Map<string, number>();
  const kept: Post[] = [];

  for (const { author, ...raw } of posts) {
    const post = { ...raw, text: safeText(raw.text) };
    if (post.text.length < MIN_LENGTH) {
      dropped.short++;
      continue;
    }
    if (findTopic(topic, post.text) === -1) {
      dropped.offTopic++;
      continue;
    }
    if (noAdult && isAdult(post.text)) {
      dropped.adult++;
      continue;
    }
    const said = phrases(post.text);
    if (seen.some((before) => overlap(before, said) >= COPY)) {
      dropped.copies++;
      continue;
    }
    const person = `${post.source}:${author}`;
    const count = perPerson.get(person) ?? 0;
    if (author && count >= MAX_PER_PERSON) {
      dropped.samePerson++;
      continue;
    }
    seen.push(said);
    perPerson.set(person, count + 1);
    kept.push({ ...post, text: partAbout(topic, post.text, MAX_LENGTH) });
  }
  return { posts: kept, dropped };
}
