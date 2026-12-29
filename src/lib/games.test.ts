import { describe, expect, it } from "vitest";
import { DEBATES } from "./debates";
import { dealHigher, isRight } from "./higher";
import { CASES, dealCases, ROUND_SIZE } from "./lineup";
import { dealMoments, MOMENTS, slotFor, TO_PLACE } from "./moments";
import { shuffle } from "./shuffle";

const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919);

describe("shuffle", () => {
  it("keeps everything, and repeats for the same number", () => {
    const list = Array.from({ length: 30 }, (_, i) => i);
    expect([...shuffle(list, 5)].sort((a, b) => a - b)).toEqual(list);
    expect(shuffle(list, 5)).toEqual(shuffle(list, 5));
    expect(shuffle(list, 5)).not.toEqual(shuffle(list, 6));
  });
  it("is fair: every item gets to be first about as often", () => {
    const first = [0, 0, 0, 0];
    for (let seed = 0; seed < 4000; seed++) first[shuffle([0, 1, 2, 3], seed)[0]]++;
    for (const n of first) expect(Math.abs(n - 1000)).toBeLessThan(150);
  });
});

describe("higher or lower", () => {
  it("uses every debate once", () => expect(new Set(dealHigher(3)).size).toBe(DEBATES.length));
  it("knows the answer, and accepts both when it's a tie", () => {
    expect([isRight({ yeah: 40 }, { yeah: 60 }, "more"), isRight({ yeah: 40 }, { yeah: 60 }, "fewer"), isRight({ yeah: 40 }, { yeah: 20 }, "fewer")]).toEqual([true, false, true]);
    expect([isRight({ yeah: 40 }, { yeah: 40 }, "more"), isRight({ yeah: 40 }, { yeah: 40 }, "fewer")]).toEqual([true, true]);
  });
});

describe("the line-up", () => {
  it("always has five cases with five different answers", () => {
    for (const seed of SEEDS) expect(new Set(dealCases(seed).map((c) => c.who)).size).toBe(ROUND_SIZE);
  });
  it("has three cases for every suspect, and for nobody", () => {
    const counts = Object.values(Object.groupBy(CASES, (c) => c.who)).map((g) => g?.length);
    expect(counts).toEqual(Array(7).fill(3));
  });
});

describe("time machine", () => {
  it("has one event a year, so there is only one right place", () => {
    expect(new Set(MOMENTS.map((m) => m.year)).size).toBe(MOMENTS.length);
  });
  it("builds a sorted line from any deal", () => {
    for (const seed of SEEDS) {
      const { start, cards } = dealMoments(seed);
      const line = [start];
      for (const card of cards) line.splice(slotFor(line, card), 0, card);
      const years = line.map((m) => m.year);
      expect(years).toHaveLength(TO_PLACE + 1);
      expect(years).toEqual([...years].sort((a, b) => a - b));
    }
  });
});
