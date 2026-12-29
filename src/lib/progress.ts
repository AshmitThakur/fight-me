import type { PhotoId } from "./photos";

/**
 * The game around the games: points, levels, quests and badges. These are plain functions, so they are easy to
 * test. use-progress.ts keeps the result in this browser and nowhere else. It knows which debates you opened, but
 * never which side you picked: a list of someone's opinions is not something this site should hold, even on their phone.
 */
export type Progress = {
  xp: number;
  streak: number; // days in a row
  lastDay: number;
  picks: string[]; // debates you picked a side in
  chats: string[]; // chats you read to the end
  badges: string[];
  quests: { day: number; counts: Record<string, number>; paid: string[] };
  best: Partial<Record<GameId, number>>;
};
export type GameId = "fight" | "mod" | "guess" | "lore" | "higher" | "lineup" | "timeline";

export type Happening =
  | { type: "pick" | "switch" | "chat"; slug: string }
  | { type: "guess"; off: number } // average distance, so lower is better
  | { type: "lore" | "lineup" | "timeline"; right: number; of: number }
  | { type: "higher"; right: number }
  | { type: "fight"; level: number; won: boolean; clean: boolean } // level 1 is the first opponent. `clean` means no bad comeback
  | { type: "mod"; points: number; survived: boolean; perfect: boolean }
  | { type: "map"; called: boolean }; // a new map was made. `called` means they guessed the result

export type Note = { kind: "xp" | "level" | "quest" | "badge"; title: string; text?: string; photo?: PhotoId };

export const START: Progress = { xp: 0, streak: 0, lastDay: 0, picks: [], chats: [], badges: [], quests: { day: 0, counts: {}, paid: [] }, best: {} };

// ---------- leagues
export const LEVELS: [name: string, from: number][] = [
  ["Lurker", 0],
  ["First-time poster", 40],
  ["Reply guy", 120],
  ["Yapper", 250],
  ["Thread starter", 450],
  ["Ratio survivor", 700],
  ["Main character", 1050],
  ["Group chat admin", 1500],
  ["Certified yapper", 2100],
  ["Touched grass", 3000],
];

export function levelOf(xp: number) {
  const index = LEVELS.findLastIndex(([, from]) => xp >= from);
  const [name, from] = LEVELS[index];
  const next = LEVELS[index + 1];
  return { number: index + 1, name, next: next?.[0], left: next ? next[1] - xp : 0, share: next ? (xp - from) / (next[1] - from) : 1 };
}

// ---------- quests: three a day, the same three for everybody
type Quest = { id: string; text: string; goal: number; href: string; count: (h: Happening) => number; best?: true };
const score = (type: Happening["type"]) => (h: Happening) => (h.type === type && "right" in h ? h.right : 0);
export const QUESTS: Quest[] = [
  { id: "fight", text: "Win an argument against an animal", goal: 1, href: "/fight", count: (h) => Number(h.type === "fight" && h.won) },
  { id: "mod", text: "Survive a minute as a mod", goal: 1, href: "/mod", count: (h) => Number(h.type === "mod" && h.survived) },
  { id: "picks", text: "Pick a side in 3 debates", goal: 3, href: "/debates", count: (h) => Number(h.type === "pick") },
  { id: "guess", text: "Finish a round of Guess the public", goal: 1, href: "/guess", count: (h) => Number(h.type === "guess") },
  { id: "higher", text: "Get 5 in a row in Higher or lower", goal: 5, href: "/higher", count: score("higher"), best: true },
  { id: "chat", text: "Read a group chat to the end", goal: 1, href: "/chats", count: (h) => Number(h.type === "chat") },
  { id: "lineup", text: "Catch 4 out of 5 in The line-up", goal: 4, href: "/lineup", count: score("lineup"), best: true },
  { id: "lore", text: "Get 5 right in Real or cap?", goal: 5, href: "/lore", count: score("lore"), best: true },
  { id: "timeline", text: "Place 4 events right in Time machine", goal: 4, href: "/timeline", count: score("timeline"), best: true },
];
export const QUEST_XP = 25;

export const questsFor = (day: number) => [0, 2, 4].map((n) => QUESTS[(day + n) % QUESTS.length]);
export const questCount = (p: Progress, quest: Quest, day: number) => (p.quests.day === day ? Math.min(quest.goal, p.quests.counts[quest.id] ?? 0) : 0);

// ---------- badges
export const DEBATE_COUNT = 48; // written down here so this file doesn't pull in every debate and chat. A test keeps them right.
export const CHAT_COUNT = 16;
export const OPPONENT_COUNT = 8;

type Badge = { id: string; name: string; how: string; photo: PhotoId; won: (p: Progress, h: Happening, hour: number) => boolean };
export const BADGES: Badge[] = [
  { id: "duck", name: "Better than a duck", how: "Win your first fight", photo: "duck", won: (_, h) => h.type === "fight" && h.won },
  { id: "clean", name: "No notes", how: "Win a fight without one bad comeback", photo: "audience", won: (_, h) => h.type === "fight" && h.won && h.clean },
  { id: "army", name: "Better than an army", how: "Beat the emu", photo: "helmet", won: (_, h) => h.type === "fight" && h.won && h.level === OPPONENT_COUNT },
  { id: "shift", name: "Unpaid internship", how: "Survive a minute as a mod", photo: "clerks", won: (_, h) => h.type === "mod" && h.survived },
  { id: "janitor", name: "Internet janitor", how: "Survive a minute as a mod without a mistake", photo: "bins", won: (_, h) => h.type === "mod" && h.perfect },
  { id: "gossip", name: "Gossip", how: "Read a group chat to the end", photo: "rocket", won: (p) => p.chats.length > 0 },
  { id: "historian", name: "Read receipts on", how: "Read every group chat", photo: "declaration", won: (p) => p.chats.length >= CHAT_COUNT },
  { id: "pollster", name: "Human pollster", how: "Be 5 points off or less in Guess the public", photo: "voters", won: (_, h) => h.type === "guess" && h.off <= 5 },
  { id: "bubble", name: "Bubble resident", how: "Be more than 30 points off in Guess the public", photo: "bath", won: (_, h) => h.type === "guess" && h.off > 30 },
  { id: "receipts", name: "Has receipts", how: "Get a perfect round in Real or cap?", photo: "phones", won: (_, h) => h.type === "lore" && h.right === h.of },
  { id: "roll", name: "On a roll", how: "Get 10 in a row in Higher or lower", photo: "donut", won: (_, h) => h.type === "higher" && h.right >= 10 },
  { id: "detective", name: "Comment detective", how: "Catch everyone in The line-up", photo: "cat", won: (_, h) => h.type === "lineup" && h.right === h.of },
  { id: "traveller", name: "Time traveller", how: "Get a perfect Time machine", photo: "beach", won: (_, h) => h.type === "timeline" && h.right === h.of },
  { id: "switch", name: "Changed my mind", how: "Switch sides in a debate. Respect.", photo: "bus", won: (_, h) => h.type === "switch" },
  { id: "owl", name: "Go to sleep", how: "Play between midnight and 5 am", photo: "moon", won: (_, _h, hour) => hour < 5 },
  { id: "questday", name: "To-do list enjoyer", how: "Finish all three quests in one day", photo: "seal", won: (p) => p.quests.paid.length === 3 },
  { id: "arcade", name: "Arcade rat", how: "Play all seven games", photo: "rabbit", won: (p) => Object.keys(p.best).length === 7 },
  { id: "maps", name: "Map maker", how: "Have a new map made", photo: "ship", won: (_, h) => h.type === "map" },
  { id: "called", name: "Called it", how: "Guess right how a new map will turn out", photo: "hat", won: (_, h) => h.type === "map" && h.called },
  { id: "regular", name: "Regular", how: "Come back 3 days in a row", photo: "kettle", won: (p) => p.streak >= 3 },
  { id: "grass", name: "Grass is overrated", how: "Come back 7 days in a row", photo: "emu", won: (p) => p.streak >= 7 },
  { id: "everything", name: "Opinion on everything", how: "Pick a side in every debate", photo: "crowd", won: (p) => p.picks.length >= DEBATE_COUNT },
];

// ---------- what a thing is worth
function worth(p: Progress, h: Happening): number {
  switch (h.type) {
    case "pick": return p.picks.includes(h.slug) ? 0 : 5; // only the first time, or tapping one button would be the best game
    case "chat": return p.chats.includes(h.slug) ? 0 : 15;
    case "switch": return 0;
    case "map": return h.called ? 30 : 10;
    case "fight": return !h.won ? 5 : h.level === (p.best.fight ?? 0) + 1 ? 25 + h.level * 5 : 10; // the first win pays, beating the duck forty times does not
    case "mod": return 5 + Math.min(45, Math.floor(h.points / 8));
    case "guess": return 10 + Math.max(0, 40 - h.off);
    case "higher": return 5 + Math.min(h.right, 20) * 3;
    default: return 5 + h.right * 8;
  }
}

const isScore = (h: Happening): h is Extract<Happening, { type: Exclude<GameId, "fight" | "mod"> }> => h.type in { guess: 1, lore: 1, higher: 1, lineup: 1, timeline: 1 };
const with_ = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);

/** Something happened. Gives back the new state and what to tell the player. Never changes the old state. */
export function record(old: Progress, h: Happening, day: number, hour: number): { progress: Progress; notes: Note[] } {
  const notes: Note[] = [];
  const p: Progress = structuredClone(old);
  let gained = worth(old, h);

  if (p.lastDay !== day) {
    p.streak = p.lastDay === day - 1 ? p.streak + 1 : 1; // a missed day starts again at one, and nothing is taken away
    p.lastDay = day;
    p.quests = { day, counts: {}, paid: [] };
    if (p.streak > 1) {
      const bonus = Math.min(p.streak, 7) * 5;
      gained += bonus;
      notes.push({ kind: "xp", title: `Day ${p.streak} in a row`, text: `+${bonus} XP` });
    }
  }
  if (h.type === "pick") p.picks = with_(p.picks, h.slug);
  if (h.type === "chat") p.chats = with_(p.chats, h.slug);
  if (isScore(h)) {
    const result = h.type === "guess" ? h.off : h.right;
    const before = p.best[h.type];
    p.best[h.type] = before === undefined ? result : h.type === "guess" ? Math.min(before, result) : Math.max(before, result);
  }
  if (h.type === "fight") {
    const beaten = p.best.fight ?? 0;
    p.best.fight = h.won && h.level === beaten + 1 ? h.level : beaten; // a friend's link can take you to a later one, but it doesn't open the ones between
  }
  if (h.type === "mod") p.best.mod = Math.max(p.best.mod ?? 0, h.points);
  // Five in a row on the home page would cover the next claim, so a pick only moves the number in the header.
  if (gained && h.type !== "pick") notes.unshift({ kind: "xp", title: `+${gained} XP` });

  for (const quest of questsFor(day)) {
    const n = quest.count(h);
    const before = p.quests.counts[quest.id] ?? 0;
    p.quests.counts[quest.id] = quest.best ? Math.max(before, n) : before + n;
    if (p.quests.counts[quest.id] >= quest.goal && !p.quests.paid.includes(quest.id)) {
      p.quests.paid.push(quest.id);
      gained += QUEST_XP;
      notes.push({ kind: "quest", title: "Quest done", text: `${quest.text}. +${QUEST_XP} XP` });
    }
  }
  for (const badge of BADGES) {
    if (p.badges.includes(badge.id) || !badge.won(p, h, hour)) continue;
    p.badges.push(badge.id);
    notes.push({ kind: "badge", title: badge.name, text: "New badge", photo: badge.photo });
  }

  p.xp += gained;
  const level = levelOf(p.xp);
  if (level.number > levelOf(old.xp).number) notes.push({ kind: "level", title: level.name, text: `League ${level.number}` });
  return { progress: p, notes };
}

// ---------- saving
const numberFrom = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const textsFrom = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string"))] : []);
const numbersFrom = (v: unknown) => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([, n]) => typeof n === "number" && Number.isFinite(n)));

const bestFrom = (v: unknown): Progress["best"] => {
  const best = Object.fromEntries(Object.entries(numbersFrom(v)).filter(([, n]) => n >= 0).map(([id, n]) => [id, Math.floor(n)]));
  if (best.fight > OPPONENT_COUNT) best.fight = OPPONENT_COUNT;
  return best;
};

/** What is saved can be old, broken or edited by hand. Anything that makes no sense is left out, so it never crashes the page. */
export function load(text: string | null): Progress {
  let saved: Record<string, unknown>;
  try {
    saved = Object(JSON.parse(text ?? "{}"));
  } catch {
    return START;
  }
  const quests = Object(saved.quests);
  return {
    xp: numberFrom(saved.xp),
    streak: numberFrom(saved.streak),
    lastDay: numberFrom(saved.lastDay),
    picks: textsFrom(saved.picks),
    chats: textsFrom(saved.chats),
    badges: textsFrom(saved.badges).filter((id) => BADGES.some((b) => b.id === id)),
    quests: { day: numberFrom(quests.day), counts: numbersFrom(quests.counts), paid: textsFrom(quests.paid) },
    best: bestFrom(saved.best),
  };
}
