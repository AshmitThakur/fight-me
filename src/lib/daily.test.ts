import { describe, expect, it } from "vitest";
import { dailyFive, ROUND, verdict, withMost } from "./daily";
import { DEBATES } from "./debates";
import { isHeavy } from "./heavy";
import { POINTS } from "./points";

describe("five a day", () => {
  it("never has the same argument twice in a round, or in two rounds after each other", () => {
    for (let day = 20_000; day < 20_400; day++) {
      const two = [...dailyFive(day), ...dailyFive(day, 1)].map((d) => d.slug);
      expect(new Set(two).size, `day ${day}`).toBe(ROUND * 2);
    }
  });
  it("gets round to every debate", () => {
    const seen = new Set(Array.from({ length: 40 }, (_, round) => dailyFive(20_816, round)).flat().map((d) => d.slug));
    expect(DEBATES.filter((d) => !seen.has(d.slug)).map((d) => d.slug)).toEqual([]);
  });
  it("knows when you're with most people", () => {
    const pizza = DEBATES.find((d) => d.slug === "pineapple-belongs-on-pizza")!;
    expect([withMost({ debate: pizza, side: "yeah" }), withMost({ debate: pizza, side: "nah" })]).toEqual([true, false]);
  });
  it("has something different to say for a good and a bad score", () => expect(new Set([0, 1, 3, 5].map(verdict)).size).toBe(4));
});

describe("the points on both sides", () => {
  it("exist for every debate, and for nothing else", () => expect(Object.keys(POINTS).sort()).toEqual(DEBATES.map((d) => d.slug).sort()));
  it.each(DEBATES.map((d) => d.slug))("are fair: %s", (slug) => {
    const { yeah, nah } = POINTS[slug];
    const [short, long] = [yeah.length, nah.length].sort((a, b) => a - b);
    expect(long / short, "one side gets much more room").toBeLessThan(1.6);
    expect(long).toBeLessThan(100);
    expect(isHeavy(`${yeah} ${nah}`)).toBe(false);
  });
  it("don't favour a side overall", () => {
    const total = (side: "yeah" | "nah") => Object.values(POINTS).reduce((n, p) => n + p[side].length, 0);
    expect(Math.abs(total("yeah") / total("nah") - 1)).toBeLessThan(0.1);
  });
});
