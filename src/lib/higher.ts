import { DEBATES, type Debate } from "./debates";
import { shuffle } from "./shuffle";

/** Every debate in a random order. Each one is compared with the one before it. */
export const dealHigher = (seed: number): Debate[] => shuffle(DEBATES, seed);

/** Did more people say yeah to `next` than to `now`? When it is a tie, both answers count. */
export function isRight(now: Pick<Debate, "yeah">, next: Pick<Debate, "yeah">, said: "more" | "fewer"): boolean {
  return now.yeah === next.yeah || next.yeah > now.yeah === (said === "more");
}

export function higherVerdict(right: number): string {
  if (right === 0) return "One question. You managed one question.";
  if (right < 5) return "You know some people. They're not representative.";
  if (right < 10) return "Suspiciously in touch with the common man. Do you own a tie?";
  if (right < 20) return "Politicians pay people for this, and those people are worse.";
  return "You ARE the public. All of it. Please stop.";
}
