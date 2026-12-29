import { z } from "zod";
import type { Ask } from "../ai/ask";
import type { Debate } from "../debates";
import { isHeavy } from "../heavy";
import { safeText } from "../text";

export type Frame = { slug: string; claim: string; search: string; heavy: boolean };

/** We won't map this. The text is shown to the visitor. */
export class Refusal extends Error {}

const LONGEST_CLAIM = 70;
export const toSlug = (claim: string) => claim.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

const SYSTEM = `You turn a topic somebody typed into one claim that people can agree or disagree with.

The claim:
- is one short sentence, at most 60 characters, that starts with a capital letter and has no full stop
- says what should happen or what is true, in the positive form. Write "Schools should ban phones", never "Schools should not allow phones". Don't use "not", "never", "no" or "don't".
- uses neutral words. Somebody on either side should say "yes, that is what we disagree about".
- is the main thing people argue about in this topic. If the person already typed a claim, keep its direction.

search: the 1 to 3 words people on both sides would use in a post about it, such as "remote work". No verbs like "ban" or "should" unless the topic makes no sense without them. Avoid words that also mean something else: "nuclear energy" is better than "nuclear power", because countries with nuclear weapons are called that too.

serious: true if it is about war, death, violence, abuse, illness or a tragedy.

verdict:
- "ok" for anything people can reasonably disagree about, politics included
- "person" if it judges a named person, instead of an idea or a policy. We map ideas, not people.
- "attack" if one side would have to say that a group of people is worth less, or deserves harm, because of religion, caste, ethnicity, gender, sexuality, disability or where they come from. A policy that affects a group is "ok".
- "unclear" if it is nonsense or nobody argues about it
If the verdict isn't "ok", leave claim and search empty.`;

const Answer = z.object({ verdict: z.enum(["ok", "person", "attack", "unclear"]), claim: z.string(), search: z.string(), serious: z.boolean() });

const REFUSALS = {
  person: "We map ideas, not people. Try the policy or the question behind it.",
  attack: "We don't map whether a group of people is worth less. Try the policy behind it.",
  unclear: "We couldn't find a debate in that. Try something people disagree about.",
};

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);

function wrongWith({ verdict, claim, search }: z.infer<typeof Answer>): string | null {
  if (verdict !== "ok") return null;
  if (claim.trim().length < 6 || claim.length > LONGEST_CLAIM) return "claim has the wrong length";
  if (/^no\b|\b(not|never|don't|shouldn't|isn't|can't|won't)\b/i.test(claim.replaceAll("’", "'"))) return "claim is negative"; // then "yeah" would mean no
  if (!toSlug(claim)) return "claim has no letters we can use in an address";
  if (!words(search).length || words(search).length > 4) return "search has the wrong length";
  return null;
}

/** Pipeline step 1. "nuclear energy??" becomes "Countries should build more nuclear power". */
export async function frame(topic: string, ask: Ask): Promise<Frame> {
  const answer = await ask({ step: "frame", system: SYSTEM, input: { topic }, schema: Answer, check: wrongWith });
  if (answer.verdict !== "ok") throw new Refusal(REFUSALS[answer.verdict]);
  const claim = safeText(answer.claim).trim().replace(/\.$/, "");
  return { slug: toSlug(claim), claim: claim[0].toUpperCase() + claim.slice(1), search: words(answer.search).join(" "), heavy: answer.serious || isHeavy(topic, claim) };
}

/** Our own debates already have a claim, so they skip the AI. None of them is heavy: we chose them ourselves. */
export const frameDebate = ({ slug, claim, topic }: Debate): Frame => ({ slug, claim, search: topic, heavy: false });
