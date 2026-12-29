import { describe, expect, it } from "vitest";
import { findDebate } from "./debates";
import { GOAL, isAside, mirror, PER_DEBATE, readLabels, score, TESTS, type Pair } from "./eval";
import type { Stance } from "./map/types";

const pairs = (text: string): Pair[] => {
  const name: Record<string, Stance> = { f: "for", a: "against", m: "mixed", n: "none" };
  return text.split(" ").map((p) => ({ truth: name[p[0]], guess: name[p[1]] }));
};

describe("scoring the AI", () => {
  it("counts by hand the same as the code", () => {
    // Truth: 4 for, 3 against, 1 mixed, 2 none. The AI gets 7 of 10.
    const s = score(pairs("ff ff ff fa aa aa an mm nn nf"));
    expect(s).toMatchObject({ posts: 10, right: 7, accuracy: 0.7, baseline: 0.4, opposite: 1 });
    expect(s.table).toEqual([[3, 1, 0, 0], [0, 2, 0, 1], [0, 0, 1, 0], [1, 0, 0, 1]]);
    expect(s.kinds[0]).toMatchObject({ posts: 4, precision: 0.75, recall: 0.75, f1: 0.75 });
    expect(s.f1).toBeCloseTo((0.75 + 2 / 3 + 1 + 0.5) / 4);
    expect(s.low).toBeLessThan(0.7);
    expect(s.high).toBeGreaterThan(0.7);
    expect(s.high).toBeLessThan(1);
    expect(score(pairs("af af fa")).opposite).toBe(3);
  });
  it("isn't impressed by an AI that always says the same", () => {
    const s = score(pairs("nn nn nn nn nn nn fn an"));
    expect(s.accuracy).toBe(s.baseline);
    expect(s.f1).toBeLessThan(0.35);
  });
  it("survives an empty list", () => expect(score([])).toMatchObject({ posts: 0, accuracy: 0, f1: 0 }));
});

describe("the mirror test", () => {
  it("wants every side to turn around", () => {
    expect(mirror(["for", "against", "for", "none", "mixed"], ["against", "for", "for", "for", "against"])).toEqual({ posts: 3, turned: 2, same: 1 });
  });
  it("doesn't accept a shrug as turning around", () => {
    expect(mirror(["against", "against", "for"], ["none", "for", "mixed"])).toEqual({ posts: 3, turned: 1, same: 0 });
  });
  it("uses debates that exist", () => {
    for (const t of TESTS) expect(findDebate(t.slug)?.claim).not.toBe(t.opposite);
    expect(TESTS.every((t) => findDebate(t.slug))).toBe(true);
  });
});

it("reads the labels file and refuses a broken one", () => {
  const line = JSON.stringify({ slug: "a", url: "u", source: "hn", text: "two\nlines", label: "for", aside: false });
  expect(readLabels(`${line}\n\n${line}\n`)).toHaveLength(2);
  expect(() => readLabels(line.replace("for", "maybe"))).toThrow();
});

it("keeps 30 of the 100 posts aside, 6 from every debate, spread out", () => {
  const places = Array.from({ length: PER_DEBATE }, (_, i) => i).filter(isAside);
  expect(places.length * TESTS.length).toBe(30);
  expect(GOAL).toBe(100);
  expect(places.filter((p) => p < PER_DEBATE / 2)).toHaveLength(3); // as many early ones as late ones
});
