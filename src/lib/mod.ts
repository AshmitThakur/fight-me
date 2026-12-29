import { shuffle } from "./shuffle";

/**
 * Mod for a minute. Comments come in faster and faster. Delete the ones that argue badly and leave the fair ones, also
 * when you don't like them. This file is the whole game without a screen: `step` moves the clock and `remove` is a tap.
 */
export type Comment = { text: string; trick?: string }; // no trick means it's a fair comment
export type Thread = { topic: string; comments: Comment[] };

const bad = (trick: string, text: string): Comment => ({ text, trick });
const fair = (text: string): Comment => ({ text });

export const THREADS: Thread[] = [
  {
    topic: "Should the canteen serve breakfast all day?",
    comments: [
      bad("Everybody says so", "Everybody knows dosa after noon is wrong."),
      bad("Slippery slope", "First all-day breakfast, then no exams, then chaos."),
      bad("Straw man", "So your plan is that the cooks never sleep."),
      bad("One cousin", "My cousin ate dosa at 4 pm and failed maths."),
      bad("Attacks the person", "Says somebody who can't boil an egg."),
      bad("Whatabout", "And the broken fan? Funny how nobody mentions the fan."),
      bad("Only two choices", "It's breakfast all day or we all starve."),
      bad("Trust me bro", "Studies prove it. Don't ask which ones."),
      bad("Because it's old", "We never had it, so it can't work."),
      fair("The kitchen closes at 11. Who would cook it?"),
      fair("I'd happily pay ten rupees more for that."),
      fair("Try it for a week and count the plates."),
      fair("I'm against it. Lunch would get less space."),
      fair("Half of us have class at 8 and miss breakfast."),
      fair("OK, I was wrong. They did try it last year."),
    ],
  },
  {
    topic: "Is it OK to recline your seat on a bus?",
    comments: [
      bad("Attacks the person", "People who recline were raised by wolves."),
      bad("Slippery slope", "Today you recline. Tomorrow you're asleep on my lap."),
      bad("Straw man", "Oh, so I should just stand for nine hours?"),
      bad("Trust me bro", "It's illegal. A pilot told me."),
      bad("Whatabout", "And the man eating fish? No? Only me? OK."),
      bad("Everybody says so", "Nobody I know has ever had a problem with it."),
      bad("Only two choices", "You recline or you hate comfort. Choose."),
      bad("After it, so because of it", "I reclined once and we arrived early. Think about it."),
      bad("Prove that it isn't", "Prove that it's NOT rude. Exactly."),
      fair("The seat has a button for it. I'd still ask first."),
      fair("At night, sure. While I'm eating, please no."),
      fair("My knees touch the seat already, so I say no."),
      fair("Good point. I hadn't thought about tall people."),
      fair("I hate it, but it's their seat as well."),
      fair("Could we do the last half of the trip only?"),
    ],
  },
  {
    topic: "Are cats better than dogs?",
    comments: [
      bad("Attacks the person", "Dog people simply can't handle the truth."),
      bad("Everybody says so", "Ten million people like cats. Case closed."),
      bad("Straw man", "So you want every dog to be homeless?"),
      bad("One cousin", "My cat is an angel, so all cats are."),
      bad("Slippery slope", "If you like dogs, next you'll like mornings."),
      bad("Whatabout", "Very quiet in here about goldfish. VERY quiet."),
      bad("No real fan would", "Real animal lovers only like cats."),
      bad("Only two choices", "You're a cat person or you're a monster."),
      bad("Trust me bro", "It's science. I saw most of a video."),
      fair("Cats need fewer walks, and I'm never home."),
      fair("It depends on your flat, to be honest."),
      fair("Dogs are more work, but I enjoy the walks."),
      fair("I prefer dogs. That's my taste, not a fact."),
      fair("I'm allergic to both, so I'll sit this one out."),
      fair("You're right about the fur. I still want a dog."),
    ],
  },
  {
    topic: "Is it rude to leave a party without saying goodbye?",
    comments: [
      bad("Attacks the person", "Only a coward leaves quietly."),
      bad("Slippery slope", "Leave one party early and you'll end up with no friends."),
      bad("Straw man", "So we should all be locked in until sunrise?"),
      bad("The good old days", "In my day people said goodbye for HOURS."),
      bad("Trust me bro", "Experts say it's rude. The best experts."),
      bad("Whatabout", "And people who come at 11 for an 8 o'clock party?"),
      bad("Everybody says so", "Literally the whole planet agrees with me here."),
      bad("One cousin", "My uncle left quietly once and lost both shoes."),
      bad("Only two choices", "Hug all forty people or never come back."),
      fair("I text the host the next day. That does it for me."),
      fair("At a small dinner, yes. In a crowd, no."),
      fair("Goodbyes take an hour, and I have a last bus."),
      fair("As the host, I do worry when somebody vanishes."),
      fair("OK, you've changed my mind. A wave is enough."),
      fair("I'd find it rude, but I'm a bit old-fashioned."),
    ],
  },
];

// ---------- the rules
export const MINUTE = 60_000;
export const SLOTS = 4;
export const LIVES = 3;
const SPEEDS = [{ gap: 1900, life: 7000 }, { gap: 1550, life: 6000 }, { gap: 1350, life: 5000 }]; // one for each thread
const LEG = MINUTE / SPEEDS.length;
const RESULT_STAYS = 900; // how long a card shows what happened to it
const BREATHER = 1300; // before the first comment of a new thread

export type How = "deleted" | "posted" | "wrong" | "fair";
export type Slot = { id: number; comment: Comment; born: number; life: number; done?: { how: How; at: number } };
export type Shift = {
  clock: number;
  slow: number; // 1, or more for people who want time to read
  leg: number;
  threads: Thread[];
  next: number; // which comment of this thread is next
  nextAt: number;
  slots: (Slot | null)[];
  ids: number;
  lives: number;
  points: number;
  streak: number;
  mistakes: { comment: Comment; topic: string; how: "posted" | "wrong" }[];
};

/** Never more than two fair ones in a row, and a bad one early on, or there would be nothing to do. */
function mixed(comments: Comment[]): Comment[] {
  const [bads, fairs] = [comments.filter((c) => c.trick), comments.filter((c) => !c.trick)];
  const out: Comment[] = [];
  let calm = 1;
  for (const c of comments) {
    const wantsFair = !c.trick && calm < 2 && fairs.length > 0;
    const pick = wantsFair || !bads.length ? fairs.shift() : bads.shift();
    if (!pick) break;
    calm = pick.trick ? 0 : calm + 1;
    out.push(pick);
  }
  return out;
}

export function startShift(seed: number, slow = 1): Shift {
  const threads = shuffle(THREADS, seed).slice(0, SPEEDS.length).map((t, i) => ({ ...t, comments: mixed(shuffle(t.comments, seed * 7 + i)) }));
  return { clock: 0, slow, leg: 0, threads, next: 0, nextAt: BREATHER, slots: Array(SLOTS).fill(null), ids: 0, lives: LIVES, points: 0, streak: 0, mistakes: [] };
}
/** Slow mode gives more time for each comment, so the minute gets longer too and everybody sees the same comments. */
export const lengthOf = (s: Shift) => MINUTE * s.slow;
export const isShiftOver = (s: Shift) => s.lives <= 0 || s.clock >= lengthOf(s);
export const survived = (s: Shift) => s.lives > 0;

function settle(s: Shift, slot: Slot, how: How): Shift {
  const right = how === "deleted" || how === "fair";
  const streak = right ? s.streak + 1 : 0;
  return {
    ...s,
    slots: s.slots.map((x) => (x === slot ? { ...slot, done: { how, at: s.clock } } : x)),
    streak,
    points: s.points + (how === "deleted" ? 10 + Math.min(10, Math.floor(streak / 3) * 2) : how === "fair" ? 5 : 0),
    lives: right ? s.lives : s.lives - 1,
    mistakes: right ? s.mistakes : [...s.mistakes, { comment: slot.comment, topic: s.threads[s.leg].topic, how: how as "posted" | "wrong" }],
  };
}

/** You tapped a comment. Tapping one that is already dealt with does nothing. */
export function remove(s: Shift, id: number): Shift {
  const slot = s.slots.find((x) => x?.id === id);
  return !slot || slot.done || isShiftOver(s) ? s : settle(s, slot, slot.comment.trick ? "deleted" : "wrong");
}

/** Time passes. Small steps only: a tab that was asleep must not lose the game in one jump. */
export function step(old: Shift, ms: number): Shift {
  if (isShiftOver(old)) return old;
  let s: Shift = { ...old, clock: old.clock + Math.min(ms, 250) };
  const leg = Math.min(SPEEDS.length - 1, Math.floor(s.clock / s.slow / LEG));
  if (leg !== s.leg) return { ...s, leg, next: 0, nextAt: s.clock + BREATHER * s.slow, slots: Array(SLOTS).fill(null) }; // the old thread is locked, and what was left in it doesn't count
  for (const slot of s.slots) {
    if (!slot) continue;
    if (slot.done) {
      if (s.clock - slot.done.at >= RESULT_STAYS) s = { ...s, slots: s.slots.map((x) => (x === slot ? null : x)) };
    } else if (s.clock - slot.born >= slot.life) s = settle(s, slot, slot.comment.trick ? "posted" : "fair");
    if (s.lives <= 0) return s;
  }
  const comments = s.threads[s.leg].comments;
  const free = s.slots.flatMap((x, i) => (x ? [] : [i]));
  if (s.clock >= s.nextAt && free.length && s.next < comments.length) {
    const { gap, life } = SPEEDS[s.leg];
    const at = free[(s.ids * 7 + s.next) % free.length];
    const fresh: Slot = { id: s.ids, comment: comments[s.next], born: s.clock, life: life * s.slow };
    s = { ...s, ids: s.ids + 1, next: s.next + 1, nextAt: s.clock + gap * s.slow, slots: s.slots.map((x, i) => (i === at ? fresh : x)) };
  }
  return s;
}

export function modVerdict(s: Shift): string {
  if (!survived(s)) return s.clock < 20_000 * s.slow ? "The comment section ate you in under twenty seconds. It's still hungry." : "You've been removed as a mod. The replies are celebrating, badly.";
  if (!s.mistakes.length) return "Not one mistake. The internet is afraid of you. It doesn't last.";
  if (s.points >= 350) return "The thread is almost civil. Somebody said 'good point'. We're calling a doctor.";
  return "You survived a whole minute online. Most people need to lie down.";
}
