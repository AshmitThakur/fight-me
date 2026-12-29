import { shorten } from "../text";

const SHORTEST = 12;
const LONGEST = 260;
const sentences = new Intl.Segmenter("en", { granularity: "sentence" });

/** Phones type curly quotes and long dashes, and AIs type straight ones. For comparing, they are the same. */
const simple = (c: string) => (/[\u2018\u2019\u02bc]/.test(c) ? "'" : /[\u201c\u201d]/.test(c) ? '"' : /[\u2010-\u2015]/.test(c) ? "-" : c.toLowerCase());

/** The text with spaces and quote marks evened out, and for each character, where it was in the original. */
function flatten(text: string): { flat: string; from: number[] } {
  let flat = "";
  const from: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = /\s/.test(text[i]) ? " " : simple(text[i]);
    if (c === " " && (flat === "" || flat.endsWith(" "))) continue;
    for (const piece of c) {
      flat += piece;
      from.push(i);
    }
  }
  return { flat, from };
}

/**
 * Looks for a quote in a post and returns the post's own words, or null if they aren't there. This is the most
 * important check on the site: an AI can invent a perfect quote, and this is where that stops.
 *
 * Exact words can still lie. "Phones should be banned" is really in "I don't think phones should be banned". So we
 * show the whole sentence around the quote, and if that is too long, dots say that something is missing.
 */
export function findQuote(text: string, quote: string): string | null {
  const wanted = flatten(quote.replace(/^[\s"'\u201c\u201d\u2018\u2019]+|[\s"'\u201c\u201d\u2018\u2019]+$/g, "").replace(/^(\.{3}|\u2026)\s*|\s*(\.{3}|\u2026)$/g, "")).flat.trim();
  if (wanted.length < SHORTEST) return null;
  const { flat, from } = flatten(text);
  const at = flat.indexOf(wanted);
  if (at === -1) return null;

  let start = from[at];
  let end = from[at + wanted.length - 1] + 1;
  while (start > 0 && isLetter(text[start]) && isLetter(text[start - 1])) start--; // never start or stop inside a word
  while (end < text.length && isLetter(text[end - 1]) && isLetter(text[end])) end++;

  const around = [...sentences.segment(text)].filter((s) => s.index < end && s.index + s.segment.length > start);
  const [first, last] = [around[0].index, around.at(-1)!.index + around.at(-1)!.segment.length];
  const whole = tidySpaces(text.slice(first, last));
  if (whole.length <= LONGEST) return whole;

  const before = text.slice(first, start).trim() ? "…" : "";
  const after = text.slice(end, last).trim() ? "…" : "";
  const found = tidySpaces(text.slice(start, end));
  return `${before}${found.length <= LONGEST ? `${found}${after}` : shorten(found, LONGEST)}`;
}

const isLetter = (c: string) => /[\p{L}\p{N}\p{M}\ud800-\udfff'\u2019]/u.test(c);
const tidySpaces = (text: string) => text.replace(/\s+/g, " ").trim();
