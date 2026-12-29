import { shorten } from "../text";

const SMALL_WORDS = new Set(["a", "an", "and", "are", "at", "be", "for", "in", "is", "it", "of", "on", "or", "should", "the", "to", "vs"]);

/** "banned" and "banning" become "ban", "guns" becomes "gun", "phones" becomes "phon", which `same` matches with "phone". */
const stem = (word: string) => (word.length > 4 ? word.replace(/(ning|ing|ned|ed|es|s)$/, "") : word.length === 4 ? word.replace(/([^s])s$/, "$1") : word);
const same = (a: string, b: string) => a === b || `${a}e` === b || a === `${b}e`;

/** Lower case words with their place in the text. Links are left out: an address is not something a person said. */
const wordsOf = (text: string) => [...text.replace(/https?:\S+/gi, (link) => " ".repeat(link.length)).matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ word: stem(m[0].toLowerCase()), at: m.index }));

/** How many other words may sit in between. */
const SLACK = 4;

/**
 * Where a post talks about the topic, or -1 if it only contains the words. A search for "nuclear power" also finds
 * "nobody should own nuclear weapons, that is simply too much power". So the topic's words have to appear
 * close together, in any order.
 */
export function findTopic(topic: string, text: string): number {
  const wanted = [...new Set(wordsOf(topic).map((w) => w.word).filter((w) => !SMALL_WORDS.has(w)))];
  if (!wanted.length) return 0;
  const words = wordsOf(text);
  const reach = wanted.length + SLACK;
  const i = words.findIndex(({ word }, i) => wanted.some((w) => same(w, word)) && wanted.every((w) => words.slice(i, i + reach).some((n) => same(w, n.word))));
  return i === -1 ? -1 : words[i].at;
}

const sentences = new Intl.Segmenter("en", { granularity: "sentence" });

/**
 * The part of a long post that is about the topic, in whole sentences. Real comments can be pages long and only
 * mention the topic near the end. Taking the first part would give the AI everything except the opinion.
 */
export function partAbout(topic: string, text: string, max: number): string {
  if (text.length <= max) return text;
  const at = Math.max(0, findTopic(topic, text));
  const all = [...sentences.segment(text)];
  let first = all.findLastIndex((s) => s.index <= at);
  let last = first;
  const length = (from: number, to: number) => (to + 1 < all.length ? all[to + 1].index : text.length) - all[from].index;
  const room = max - 2; // for the dots
  if (length(first, last) > room) {
    const start = Math.max(all[first].index, at - Math.floor(max / 3)); // one endless sentence
    return `${start > 0 ? "…" : ""}${shorten(text.slice(start).replace(/^\S*\s/, ""), room)}`;
  }
  while (true) {
    const after = last + 1 < all.length && length(first, last + 1) <= room;
    if (after) last++;
    const before = first > 0 && length(first - 1, last) <= room;
    if (before) first--;
    if (!after && !before) break;
  }
  const part = text.slice(all[first].index, all[first].index + length(first, last)).trim();
  return `${first > 0 ? "…" : ""}${part}${last < all.length - 1 ? "…" : ""}`;
}
