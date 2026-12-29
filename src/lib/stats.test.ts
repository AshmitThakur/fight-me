import { describe, expect, it } from "vitest";
import { isClearGap, likelyRange } from "./stats";

describe("likelyRange", () => {
  it("matches a known answer: 50 of 100 is 40% to 60%", () => {
    const { low, high } = likelyRange(50, 100);
    expect(low).toBeCloseTo(40.4, 1);
    expect(high).toBeCloseTo(59.6, 1);
  });
  it("doesn't claim to be sure after five posts", () => {
    expect(likelyRange(0, 5).high).toBeGreaterThan(40);
    expect(likelyRange(5, 5).low).toBeLessThan(60);
  });
  it("gets narrower with more posts", () => {
    const width = (n: number) => likelyRange(n / 2, n).high - likelyRange(n / 2, n).low;
    expect(width(1000)).toBeLessThan(width(100));
  });
});

describe("isClearGap", () => {
  it("needs enough posts for the same percentages to mean something", () => {
    expect(isClearGap(52, 37, 100)).toBe(false);
    expect(isClearGap(520, 370, 1000)).toBe(true);
  });
  it("treats both sides the same", () => {
    expect(isClearGap(37, 60, 100)).toBe(isClearGap(60, 37, 100));
  });
  it("has nothing to say about no posts", () => {
    expect(isClearGap(0, 0, 0)).toBe(false);
  });
});
