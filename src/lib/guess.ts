import { DEBATES, type Debate } from "./debates";

export const ROUND_SIZE = 5;
const STEP = 7; // shares no factor with the number of debates, so walking in sevens visits every one before repeating

/** Five polls. Round 0 of a day is the same for everybody, so you can compare with friends. */
export function dealPolls(day: number, round: number, all: Debate[] = DEBATES): Debate[] {
  const start = (day + round) * ROUND_SIZE;
  return Array.from({ length: ROUND_SIZE }, (_, i) => all[((start + i) * STEP) % all.length]);
}

/** How many points the guess was off by. */
export const missedBy = (guess: number, debate: Pick<Debate, "yeah">) => Math.abs(guess - debate.yeah);

export function reaction(off: number): string {
  if (off === 0) return "Exactly right. Creepy. Are you the public?";
  if (off <= 5) return "You know these people. We're sorry.";
  if (off <= 15) return "Not bad, for a guess you'll later call a feeling.";
  if (off <= 30) return "The public has surprised you. It does that. Usually on a Thursday.";
  return "That wasn't a guess, that was a wish.";
}

export function average(misses: number[]): number {
  return Math.round(misses.reduce((sum, n) => sum + n, 0) / (misses.length || 1));
}

export function verdict(off: number): string {
  if (off <= 5) return "The pollsters are calling. They're crying a bit.";
  if (off <= 12) return "Good enough to run for office. So, not very.";
  if (off <= 22) return "You read eleven comments and thought that was everybody.";
  return "You live in a bubble. It has a lovely view of itself.";
}

/** One square for each guess, so you can share the result without spoiling the answers. */
export const squares = (misses: number[]) => misses.map((n) => (n <= 5 ? "\u{1F7E9}" : n <= 15 ? "\u{1F7E8}" : "\u{1F7E5}")).join("");
