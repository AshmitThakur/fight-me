import { describe, expect, it } from "vitest";
import { yearLine } from "./year-line";

const BOX = { left: 0, right: 300, top: 0, bottom: 100 };
const year = (y: number, yeah: number, posts = 10) => ({ year: y, yeah, posts });

describe("the line through the years", () => {
  it("puts years next to each other at the right height", () => {
    const { points, pieces, missing } = yearLine([year(2023, 0), year(2024, 5), year(2025, 10), year(2026, 2)], BOX);
    expect(points.map((p) => [p.x, p.y])).toEqual([[0, 100], [100, 50], [200, 0], [300, 80]]);
    expect(pieces.map((p) => p.gap)).toEqual([false, false, false]);
    expect(missing).toEqual([]);
  });
  it("leaves the space of a missing year empty, and marks the line across it", () => {
    const { points, pieces, missing } = yearLine([year(2023, 1), year(2025, 9), year(2026, 9)], BOX);
    expect(points.map((p) => p.x)).toEqual([0, 200, 300]);
    expect(pieces.map((p) => p.gap)).toEqual([true, false]);
    expect(missing).toEqual([{ year: 2024, x: 100 }]);
  });
  it("survives one year, and none", () => {
    expect(yearLine([year(2026, 5)], BOX).points[0]).toMatchObject({ x: 0, y: 50 });
    expect(yearLine([], BOX)).toEqual({ points: [], pieces: [], missing: [] });
  });
});
