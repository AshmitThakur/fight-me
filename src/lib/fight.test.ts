import { describe, expect, it } from "vitest";
import { challengePath, deal, hit, readChallenge, isOpen, isOver, isWon, KNOCKOUT, OPPONENTS, startOf, type Answer, type Fight, type Opponent } from "./fight";

const play = (o: Opponent, pick: (i: number) => Answer): Fight => {
  let f = startOf(o);
  for (let i = 0; !isOver(f, o.moves.length); i++) f = hit(f, pick(i));
  return f;
};

describe.each(OPPONENTS)("$id", (o) => {
  it("can be beaten with good answers, and never with weak or bad ones", () => {
    expect(isWon(play(o, () => ({ kind: "good" })))).toBe(true);
    expect(isWon(play(o, () => ({ kind: "weak" })))).toBe(false);
    expect(isWon(play(o, () => ({ kind: "bad" })))).toBe(false);
  });
  it("forgives one mistake", () => {
    for (let miss = 0; miss < o.moves.length; miss++) expect(isWon(play(o, (i) => ({ kind: i === miss ? "bad" : "good" })))).toBe(true);
  });
  it("says something different every time, in lines that fit on a phone", () => {
    const said = o.moves.flatMap((m) => [m.says, m.why, m.slip, ...m.good, ...m.weak, ...m.bad, m.source[1]]);
    expect(new Set(said).size).toBe(said.length);
    for (const m of o.moves) for (const kind of ["good", "weak", "bad"] as const) expect(m[kind][0].length, m[kind][0]).toBeLessThanOrEqual(62);
    for (const line of said) expect(line, line).not.toMatch(/[\u2013\u2014]| {2}/);
  });
  it("has lines with a source and lines without one", () => {
    expect(new Set(o.moves.map((m) => m.source[0])).size).toBe(2);
  });
});

describe("the fight", () => {
  it("doesn't give the answer away by its length", () => {
    const longest = OPPONENTS.flatMap((o) => o.moves).filter((m) => m.good[0].length > Math.max(m.weak[0].length, m.bad[0].length)).length;
    expect(longest / OPPONENTS.flatMap((o) => o.moves).length).toBeLessThan(0.5);
  });
  it("beats people who only guess, most of the time", () => {
    let won = 0;
    let n = 1;
    const dice = () => (n = (n * 48_271) % 2_147_483_647) % 3;
    for (let i = 0; i < 4000; i++) if (isWon(play(OPPONENTS[i % OPPONENTS.length], () => ({ kind: (["good", "weak", "bad"] as const)[dice()] })))) won++;
    expect(won / 4000).toBeLessThan(0.35);
    expect(won).toBeGreaterThan(100);
  });
  it("pays for good answers in a row, for quick ones, and for asking at the right moment", () => {
    const f = { share: 50, streak: 0, at: 0, asked: false };
    const one = hit(f, { kind: "good" });
    expect(hit(one, { kind: "good" }).share - one.share).toBeGreaterThan(one.share - f.share);
    expect(hit(f, { kind: "good", quick: true }).share).toBeGreaterThan(one.share);
    expect(hit(f, { kind: "bad", quick: true }).share).toBe(hit(f, { kind: "bad" }).share);
    expect(hit(f, { kind: "source", works: true })).toMatchObject({ asked: true, streak: 1 });
    expect(hit(f, { kind: "source", works: false }).share).toBeLessThan(50);
  });
  it("stays between 0 and 100 and ends at a knockout", () => {
    expect(hit({ share: 99, streak: 3, at: 1, asked: false }, { kind: "good" }).share).toBe(100);
    expect(hit({ share: 3, streak: 0, at: 1, asked: false }, { kind: "bad" }).share).toBe(0);
    expect(isOver({ share: KNOCKOUT, streak: 0, at: 1, asked: false }, 6)).toBe(true);
    expect(isOver({ share: 100 - KNOCKOUT, streak: 0, at: 1, asked: false }, 6)).toBe(true);
    expect(isOver({ share: 50, streak: 0, at: 5, asked: false }, 6)).toBe(false);
  });
  it("deals the same fight for the same number, with the punchline last", () => {
    for (const o of OPPONENTS) {
      expect(deal(o, 7)).toEqual(deal(o, 7));
      for (let seed = 0; seed < 20; seed++) {
        const dealt = deal(o, seed);
        expect(dealt.at(-1)!.says).toBe(o.moves.at(-1)!.says);
        expect(new Set(dealt.map((m) => m.says)).size).toBe(o.moves.length);
        for (const m of dealt) expect(m.options.map((x) => x.kind).sort()).toEqual(["bad", "good", "weak"]);
      }
    }
    const places = Array.from({ length: 60 }, (_, seed) => deal(OPPONENTS[0], seed)[0].options.findIndex((x) => x.kind === "good"));
    expect(new Set(places).size).toBe(3);
  });
  it("reads a friend's link, and ignores one that makes no sense", () => {
    for (const [at, o] of OPPONENTS.entries()) {
      const link = new URL(challengePath(o, 88), "https://x.y").searchParams;
      expect(readChallenge(link.get("vs"), link.get("beat"))).toEqual({ at, beat: 88 });
    }
    for (const [vs, beat] of [["duck", "101"], ["duck", "50"], ["duck", "-9"], ["duck", "1e2"], ["goose", "80"], ["__proto__", "80"], [["duck", "cat"], "80"], [undefined, undefined], ["duck", "<b>80"]]) expect(readChallenge(vs, beat)).toBeNull();
  });
  it("opens the next opponent when you beat one", () => {
    expect(OPPONENTS.map((_, i) => isOpen(i, 0))).toEqual([true, ...Array(OPPONENTS.length - 1).fill(false)]);
    expect(isOpen(3, 3)).toBe(true);
  });
});
