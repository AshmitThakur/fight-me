import { describe, expect, it } from "vitest";
import { CHATS } from "./chats";
import { DEBATES } from "./debates";
import { OPPONENTS } from "./fight";
import { BADGES, CHAT_COUNT, OPPONENT_COUNT, DEBATE_COUNT, LEVELS, levelOf, load, QUESTS, questCount, questsFor, record, START, type Happening, type Progress } from "./progress";

const DAY = 20_000;
const NOON = 12;
const play = (events: Happening[], from: Progress = START, day = DAY) => events.reduce((p, h) => record(p, h, day, NOON).progress, from);

describe("points", () => {
  it("pays for a debate or a chat once, however often you come back", () => {
    const once = play([{ type: "pick", slug: "pizza" }]);
    expect(play([{ type: "pick", slug: "pizza" }], once).xp - once.xp).toBe(0);
  });
  it("pays more for a better guess, and always something for playing", () => {
    const xp = (off: number) => record(START, { type: "guess", off }, 20_002, NOON).progress.xp;
    expect(xp(3)).toBeGreaterThan(xp(20));
    expect(xp(90)).toBeGreaterThan(0);
  });
  it("pays for the first win against each animal, and remembers how far you got", () => {
    const fight = (from: Progress, level: number, won: boolean) => record(from, { type: "fight", level, won, clean: false }, 20_002, NOON).progress;
    const lost = fight(START, 1, false);
    expect(lost.best.fight).toBe(0); // played, but nobody beaten
    const duck = fight(lost, 1, true);
    const again = fight(duck, 1, true);
    expect(duck.xp - lost.xp).toBeGreaterThan(again.xp - duck.xp);
    expect(fight(fight(again, 2, true), 1, true).best.fight).toBe(2);
    expect(fight(fight(again, 2, true), 3, false).best.fight).toBe(2);
    expect(fight(again, 7, true).best.fight).toBe(1); // a challenge from a friend opens nothing
  });
  it("never changes the state it was given", () => {
    const before = structuredClone(START);
    record(START, { type: "chat", slug: "pluto" }, DAY, NOON);
    expect(START).toEqual(before);
  });
  it("never remembers which side you picked", () => {
    expect(JSON.stringify(play([{ type: "pick", slug: "pizza" }, { type: "switch", slug: "pizza" }]))).not.toMatch(/yeah|nah/);
  });
});

describe("levels", () => {
  it("go up in order", () => {
    const from = LEVELS.map(([, xp]) => xp);
    expect(from).toEqual([...from].sort((a, b) => a - b));
  });
  it("say how far the next one is", () => {
    expect(levelOf(0)).toMatchObject({ number: 1, name: "Lurker", left: 40, share: 0 });
    expect(levelOf(39)).toMatchObject({ number: 1, left: 1 });
    expect(levelOf(40)).toMatchObject({ number: 2, share: 0 });
    expect(levelOf(999_999)).toMatchObject({ number: LEVELS.length, next: undefined, share: 1 });
  });
});

describe("streaks", () => {
  const day = (p: Progress, d: number) => record(p, { type: "switch", slug: "x" }, d, NOON).progress;
  it("grow each day and start again after a gap, without taking points away", () => {
    const three = day(day(day(START, 100), 101), 102);
    expect(three.streak).toBe(3);
    expect(day(three, 102).streak).toBe(3);
    const back = day(three, 110);
    expect(back.streak).toBe(1);
    expect(back.xp).toBe(three.xp);
  });
});

describe("quests", () => {
  it("are three different ones every day", () => {
    for (let d = 0; d < QUESTS.length; d++) expect(new Set(questsFor(d).map((x) => x.id)).size).toBe(3);
  });
  it("pay once, and start again the next day", () => {
    const day = QUESTS.findIndex((x) => x.id === "guess");
    const quest = questsFor(day)[0];
    const first = record(START, { type: "guess", off: 20 }, day, NOON);
    expect(first.notes.map((n) => n.kind)).toContain("quest");
    expect(record(first.progress, { type: "guess", off: 20 }, day, NOON).notes.map((n) => n.kind)).not.toContain("quest");
    expect([questCount(first.progress, quest, day), questCount(first.progress, quest, day + 1)]).toEqual([1, 0]);
  });
  it("want five in one go, not one five times", () => {
    const day = QUESTS.findIndex((x) => x.id === "higher");
    const p = play(Array.from({ length: 5 }, () => ({ type: "higher" as const, right: 1 })), START, day);
    expect(p.quests.paid).not.toContain("higher");
  });
});

describe("badges", () => {
  it("can all be won", () => {
    const perfect: Happening[] = [...[1, 2, 3, 4, 5, 6, 7, 8].map((level) => ({ type: "fight" as const, level, won: true, clean: true })), { type: "mod", points: 400, survived: true, perfect: true }, { type: "guess", off: 2 }, { type: "guess", off: 50 }, { type: "lore", right: 6, of: 6 }, { type: "higher", right: 12 }, { type: "lineup", right: 5, of: 5 }, { type: "timeline", right: 5, of: 5 }, { type: "switch", slug: "a" }, { type: "map", called: true }];
    const all: Happening[] = [...DEBATES.map((d) => ({ type: "pick" as const, slug: d.slug })), ...CHATS.map((c) => ({ type: "chat" as const, slug: c.slug })), ...perfect];
    let p = START;
    for (let d = 0; d < 7; d++) p = play(all, p, DAY + d);
    p = record(p, perfect[0], DAY + 7, 3).progress; // three in the morning
    expect(p.badges.sort()).toEqual(BADGES.map((b) => b.id).sort());
  });
  it("count every debate and chat we have", () => {
    expect([DEBATE_COUNT, CHAT_COUNT, OPPONENT_COUNT]).toEqual([DEBATES.length, CHATS.length, OPPONENTS.length]);
  });
});

describe("loading what was saved", () => {
  it("makes sense of best scores that somebody changed by hand", () => {
    expect(load('{"best":{"fight":99,"lore":2.7,"guess":"x"}}').best).toEqual({ fight: 8, lore: 2 });
  });
  it("gives back what went in", () => {
    const p = play([{ type: "pick", slug: "pizza" }, { type: "higher", right: 4 }]);
    expect(load(JSON.stringify(p))).toEqual(p);
  });
  it.each([null, "", "nonsense", "null", "[]", "7", '{"xp":-5,"picks":"x","best":null,"quests":3}', '{"best":{"fight":-3,"lore":-1}}', '{"xp":1e999}'])("survives %j", (text) => {
    expect(load(text)).toEqual(START);
  });
});
