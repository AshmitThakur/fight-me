import { DEBATES, type Debate } from "./debates";

/** Real politics. There is never more than one of these in a round, and never first. */
const SERIOUS = new Set(["give-the-elgin-marbles-back-to-greece", "reselling-tickets-for-profit-should-be-illegal", "britain-should-keep-its-monarchy", "ban-social-media-for-under-14s", "ban-ai-tools-in-schools", "social-media-is-good-for-democracy", "ai-will-create-more-jobs-than-it-kills", "voting-should-be-compulsory", "ban-social-media-for-under-16s", "schools-should-ban-phones-all-day", "keep-summer-time-all-year", "build-a-nuclear-plant-near-me", "the-voting-age-should-be-16"]);
const LIGHT = DEBATES.filter((d) => !SERIOUS.has(d.slug));
const HEAVIER = DEBATES.filter((d) => SERIOUS.has(d.slug));

export const ROUND = 5;

/** Walks through a list in steps, so a round never has two of the same and neighbours in the list end up apart. */
const walk = (list: Debate[], from: number, step: number) => list[(from * step) % list.length];

/** Five arguments for a day. Everybody gets the same ones. `round` counts up when somebody wants five more. */
export function dailyFive(day: number, round = 0): Debate[] {
  const n = day + round;
  const light = Array.from({ length: ROUND - 1 }, (_, i) => walk(LIGHT, n * (ROUND - 1) + i, 11));
  return [...light.slice(0, 3), walk(HEAVIER, n, 5), light[3]];
}

export type Answer = { debate: Debate; side: "yeah" | "nah"; changed: boolean };

/** Were you on the bigger side? A tie counts, because then nobody is alone. */
export const withMost = ({ debate, side }: Pick<Answer, "debate" | "side">) => debate[side] >= debate[side === "yeah" ? "nah" : "yeah"];

export function verdict(crowd: number): string {
  if (crowd === ROUND) return "You are the public. Adverts are made for you personally.";
  if (crowd >= 3) return "Mostly normal, with a few surprises. That's the best kind of person.";
  if (crowd > 0) return "You swim the other way. Lonely, but nice and quiet.";
  return "Nobody agrees with you on anything. Have you thought about a podcast?";
}
