import { z } from "zod";
import type { Stance } from "./map/types";
import { likelyRange } from "./stats";

/** How often is the AI right? We sort posts by hand, give the same posts to the AI, and compare. */
export const STANCES = ["for", "against", "mixed", "none"] as const satisfies Stance[];

/**
 * The debates we test with, and the opposite of each claim. The opposite is for the mirror test: if a post is for
 * the claim, it has to be against the opposite. That shows whether the AI reads the post or only likes a side.
 */
export const TESTS = [
  { slug: "ban-social-media-for-under-16s", opposite: "Let under-16s use social media" },
  { slug: "schools-should-ban-phones-all-day", opposite: "Schools should allow phones" },
  { slug: "ai-will-create-more-jobs-than-it-kills", opposite: "AI will kill more jobs than it creates" },
  { slug: "reselling-tickets-for-profit-should-be-illegal", opposite: "Reselling tickets for profit should be legal" },
  { slug: "pineapple-belongs-on-pizza", opposite: "Pineapple ruins pizza" },
];
export const PER_DEBATE = 20; // the same number the AI gets at once when it makes a map
export const GOAL = TESTS.length * PER_DEBATE;

/**
 * 6 of every 20 posts are kept aside, 30 in all. We change the prompts by looking at the other 70, so a score on
 * those 70 is too kind: it is like practising with the exam. The 30 are used once, at the very end.
 * The places are fixed before you sort anything and spread over the 20, because people get tired and less careful.
 */
const ASIDE = new Set([2, 5, 8, 12, 15, 18]);
export const isAside = (place: number) => ASIDE.has(place % PER_DEBATE);

/** One line in eval/labels.jsonl. */
export const LabelSchema = z.object({ slug: z.string(), url: z.string(), source: z.enum(["hn", "bluesky", "lemmy"]), text: z.string(), label: z.enum(STANCES), aside: z.boolean() });
export type Label = z.infer<typeof LabelSchema>;
export const readLabels = (file: string): Label[] => file.split("\n").filter((line) => line.trim()).map((line) => LabelSchema.parse(JSON.parse(line)));

export type Pair = { truth: Stance; guess: Stance };

const share = (part: number, whole: number) => (whole ? part / whole : 0);

/**
 * Accuracy alone can fool you: if half of the posts are "none", always saying "none" is right half of the time. So
 * there is also a baseline (always give the most common answer) and F1, which is low when one kind is often missed.
 */
export function score(pairs: Pair[]) {
  const count = (test: (p: Pair) => boolean) => pairs.filter(test).length;
  const right = count((p) => p.truth === p.guess);
  const kinds = STANCES.map((stance) => {
    const hits = count((p) => p.truth === stance && p.guess === stance);
    const truly = count((p) => p.truth === stance);
    const precision = share(hits, count((p) => p.guess === stance)); // of the ones it called this, how many were
    const recall = share(hits, truly); // of the ones that were this, how many it found
    return { stance, posts: truly, precision, recall, f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0 };
  });
  const present = kinds.filter((k) => k.posts > 0);
  const range = likelyRange(right, pairs.length);
  return {
    posts: pairs.length,
    right,
    accuracy: share(right, pairs.length),
    low: range.low / 100,
    high: range.high / 100,
    baseline: share(Math.max(0, ...kinds.map((k) => k.posts)), pairs.length),
    f1: share(present.reduce((sum, k) => sum + k.f1, 0), present.length),
    opposite: count((p) => (p.truth === "for" && p.guess === "against") || (p.truth === "against" && p.guess === "for")), // the worst mistake
    kinds,
    table: STANCES.map((truth) => STANCES.map((guess) => count((p) => p.truth === truth && p.guess === guess))), // rows: us, columns: the AI
  };
}

/** Of the posts that took a side the first time, how many took the other side when the claim was turned around? */
export function mirror(first: Stance[], second: Stance[]) {
  const sided = first.flatMap((stance, i) => (stance === "for" || stance === "against" ? [[stance, second[i]]] : []));
  return { posts: sided.length, turned: sided.filter(([a, b]) => (a === "for" ? b === "against" : b === "for")).length, same: sided.filter(([a, b]) => a === b).length };
}

/** What eval/report.json holds. `prompt` is a short code for the instructions the AI got, so we can see if they changed afterwards. */
export type Reports = { practice: Report | null; final: Report | null };
export type Report = ReturnType<typeof score> & { prompt: string; madeAt: string; models: string[]; lost: number; quotes: { asked: number; real: number }; mirror: ReturnType<typeof mirror> };
