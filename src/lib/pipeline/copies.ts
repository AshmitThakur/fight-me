import { toWords } from "../text";

/** Every run of three words in a text: "build more reactors now" gives "build more reactors" and "more reactors now". */
export function phrases(text: string): Set<string> {
  const words = toWords(text);
  if (words.length <= 3) return new Set([words.join(" ")]);
  return new Set(words.slice(2).map((_, i) => words.slice(i, i + 3).join(" ")));
}

/** 1 = the same phrases, 0 = none shared. This is called Jaccard similarity: shared phrases divided by all phrases. */
export function overlap(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const phrase of a) if (b.has(phrase)) shared++;
  return shared / (a.size + b.size - shared || 1);
}
