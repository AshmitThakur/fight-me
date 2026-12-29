import { shuffle } from "./shuffle";

export type SuspectId = "receipt" | "bus" | "goalposts" | "straw" | "slope" | "professor";
export type Case = { said: string; reply: string; who: SuspectId | "nobody"; why: string };

/**
 * Small arguments about nothing important, so nobody has to agree with a side to spot the trick. We wrote them all.
 * "nobody" is for fair replies: spotting tricks that aren't there is a bad habit too.
 */
export const CASES: Case[] = [
  { said: "Does cold coffee really keep you awake longer?", reply: "Yes bro, it's scientifically proven. Trust me.", who: "receipt", why: "Which science? A claim that big needs a source." },
  { said: "I don't think cats know what day it is.", reply: "Studies show that they do. Many studies. The best ones.", who: "receipt", why: "\"Studies show\" without a study is just a louder opinion." },
  { said: "Did the canteen samosas get smaller this year?", reply: "Everybody knows they did. I read it somewhere.", who: "receipt", why: "Somewhere is not a source. A ruler would have worked." },
  { said: "You left your plates in the sink again.", reply: "What about the time you finished my shampoo?", who: "bus", why: "The shampoo may be a real crime. It doesn't wash the plates." },
  { said: "Your part of the group project is missing.", reply: "And what about Rohit? He was late to the farewell party.", who: "bus", why: "Rohit just got hit by the subject changing." },
  { said: "Pineapple makes the pizza soggy.", reply: "Oh, but nobody talks about people who eat pizza with a fork.", who: "bus", why: "Now we're talking about forks, and nobody answered the soggy part." },
  { said: "You said no phone lasts two days. Mine does.", reply: "OK, but does it last two days while filming in 4K?", who: "goalposts", why: "The 4K part wasn't in the original bet." },
  { said: "You asked for one good film with songs in it. Here are five.", reply: "Fine, but none of them is in black and white.", who: "goalposts", why: "He got what he asked for, so he asked for something else." },
  { said: "You said nobody would come. Thirty people came.", reply: "I meant nobody important.", who: "goalposts", why: "\"Nobody\" quietly turned into \"nobody important\"." },
  { said: "Maybe the fan doesn't need to be on speed five.", reply: "So you want all of us to melt.", who: "straw", why: "Speed four was on offer. Melting was not." },
  { said: "I think attendance should count a little less.", reply: "So your plan is to close the college.", who: "straw", why: "It's much easier to argue with a plan nobody has." },
  { said: "I prefer tea.", reply: "Wow. Why do you hate people who drink coffee?", who: "straw", why: "Liking one thing is not a war on the other." },
  { said: "Can we start at ten instead of nine?", reply: "First it's ten, then it's noon, and by March nobody has a job.", who: "slope", why: "Each step needs a reason. This one skipped all of them." },
  { said: "The dog can sleep on the sofa tonight.", reply: "Today the sofa. Tomorrow he's driving the car.", who: "slope", why: "He'd be a careful driver, but it doesn't follow." },
  { said: "Let's put ketchup on the table.", reply: "Next it's ketchup on biryani, and then it's the end of society.", who: "slope", why: "The bottle can stay on the table and society can stay too." },
  { said: "Your going to love this new dosa place.", reply: "*You're.", who: "professor", why: "Correct, and completely useless. The dosa was never discussed." },
  { said: "It took forever to get a rickshaw.", reply: "Actually, it can't have taken forever, since you are here.", who: "professor", why: "Everybody knew what it meant. The point was the wait." },
  { said: "A million people were there, so let's book early next time.", reply: "The stadium only holds 55,000. Please be precise.", who: "professor", why: "He fixed the number and skipped the good idea." },
  { said: "The bus is faster than the metro.", reply: "I timed both for a week, and the metro won on four days.", who: "nobody", why: "A direct answer with a test behind it. More of this, please." },
  { said: "Let's move the party to Sunday.", reply: "Half of us have an exam on Monday morning. How about Saturday?", who: "nobody", why: "A reason and another idea. That's just a good reply." },
  { said: "Cold pizza is better than hot pizza.", reply: "I like it hot, because the cheese is softer. But that's a matter of taste.", who: "nobody", why: "They disagree and nobody cheated. It can be done." },
];
export const ROUND_SIZE = 5;

/** Five cases with different culprits, so the answer is never the same person twice. */
export function dealCases(seed: number): Case[] {
  const seen = new Set<string>();
  return shuffle(CASES, seed).filter((c) => !seen.has(c.who) && seen.add(c.who)).slice(0, ROUND_SIZE);
}

export function lineupVerdict(right: number): string {
  if (right === ROUND_SIZE) return "Every comment section needs you. What a terrible gift.";
  if (right >= 3) return "Good eye. The rest got away on the whatabout bus.";
  if (right >= 1) return "The suspects say thank you, and same time tomorrow?";
  return "Zero. Statistically, you're one of the suspects.";
}
