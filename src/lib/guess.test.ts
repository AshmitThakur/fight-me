import { describe, expect, it } from "vitest";
import { DEBATES } from "./debates";
import { average, dealPolls, missedBy, ROUND_SIZE, squares } from "./guess";

describe("guess the public", () => {
  it("never asks the same thing twice in a round, on any day", () => {
    for (let day = 20_000; day < 20_060; day++) expect(new Set(dealPolls(day, 0)).size).toBe(ROUND_SIZE);
  });
  it("shows every debate sooner or later", () => {
    const seen = new Set(Array.from({ length: DEBATES.length }, (_, round) => dealPolls(0, round)).flat());
    expect(seen.size).toBe(DEBATES.length); // fails if someone adds debates until there are a multiple of 7
  });
  it("gives everybody the same five on the same day", () => {
    expect(dealPolls(20_815, 0)).toEqual(dealPolls(20_815, 0));
    expect(dealPolls(20_815, 1)).not.toEqual(dealPolls(20_815, 0));
  });
  it("scores by distance, in both directions", () => {
    expect([missedBy(40, { yeah: 63 }), missedBy(80, { yeah: 63 })]).toEqual([23, 17]);
    expect(average([4, 6, 11])).toBe(7);
    expect(average([])).toBe(0);
  });
  it("shares a result that spoils nothing", () => {
    expect(squares([2, 12, 40])).toBe("\u{1F7E9}\u{1F7E8}\u{1F7E5}");
  });
});
