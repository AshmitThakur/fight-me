import { describe, expect, it } from "vitest";
import { isShiftOver, lengthOf, LIVES, MINUTE, modVerdict, remove, SLOTS, startShift, step, survived, THREADS, type Shift } from "./mod";

/** Plays a whole shift. `tap` decides for each comment that is waiting. */
function play(seed: number, tap: (s: Shift, id: number, trick?: string) => boolean, slow = 1): Shift {
  let s = startShift(seed, slow);
  for (let i = 0; i < 20_000 && !isShiftOver(s); i++) {
    s = step(s, 16);
    for (const slot of s.slots) if (slot && !slot.done && s.clock - slot.born > 900 && tap(s, slot.id, slot.comment.trick)) s = remove(s, slot.id);
  }
  return s;
}

describe("the comments", () => {
  const all = THREADS.flatMap((t) => t.comments);
  it("are all different, and short enough to read in a hurry", () => {
    expect(new Set(all.map((c) => c.text)).size).toBe(all.length);
    for (const c of all) expect(c.text.length, c.text).toBeLessThanOrEqual(56);
  });
  it("are about as long when they are fair, so length gives nothing away", () => {
    const mean = (list: typeof all) => list.reduce((n, c) => n + c.text.length, 0) / list.length;
    expect(Math.abs(mean(all.filter((c) => c.trick)) - mean(all.filter((c) => !c.trick)))).toBeLessThan(5);
  });
  it("are enough for every thread, at every speed", () => {
    for (const t of THREADS) {
      expect(t.comments.filter((c) => c.trick).length).toBeGreaterThanOrEqual(8);
      expect(t.comments.filter((c) => !c.trick).length).toBeGreaterThanOrEqual(5);
    }
  });
});

describe("a shift", () => {
  it("is survived without a mistake by somebody who is always right", () => {
    for (let seed = 1; seed < 25; seed++) {
      const s = play(seed, (_, __, trick) => trick !== undefined);
      expect(survived(s)).toBe(true);
      expect(s.mistakes).toEqual([]);
      expect(s.points).toBeGreaterThan(300);
    }
  });
  it("can't be won by deleting everything, or by doing nothing", () => {
    for (let seed = 1; seed < 25; seed++) {
      expect(survived(play(seed, () => true))).toBe(false);
      expect(survived(play(seed, () => false))).toBe(false);
    }
  });
  it("always gives you something to do", () => {
    for (let seed = 1; seed < 60; seed++)
      for (const { comments } of startShift(seed).threads) {
        expect(new Set(comments).size).toBe(15);
        expect(comments.slice(0, 2).some((c) => c.trick)).toBe(true);
        const firstTen = comments.slice(0, 11).map((c) => (c.trick ? "b" : "f")).join("");
        expect(firstTen).not.toContain("fff");
        expect(firstTen).toContain("f");
      }
  });
  it("shows a new comment often enough that it never gets dull", () => {
    const s = play(3, (_, __, trick) => trick !== undefined);
    expect(s.ids).toBeGreaterThan(28);
  });
  it("gives slow readers the same comments and more time", () => {
    const right = (_: Shift, __: number, trick?: string) => trick !== undefined;
    const [fast, slow] = [play(5, right), play(5, right, 2)];
    expect(lengthOf(slow)).toBe(MINUTE * 2);
    expect(Math.abs(slow.ids - fast.ids)).toBeLessThanOrEqual(3);
  });
  it("counts a comment once, however often you tap it", () => {
    let s = startShift(1);
    while (!s.slots.some(Boolean)) s = step(s, 100);
    const { id } = s.slots.find(Boolean)!;
    const once = remove(s, id);
    expect(remove(once, id)).toBe(once);
    expect(remove(s, 999)).toBe(s);
  });
  it("doesn't end because the tab was asleep", () => {
    let s = startShift(1);
    while (!s.slots.some(Boolean)) s = step(s, 100);
    expect(step(s, 3_600_000).lives).toBe(LIVES);
  });
  it("never has more comments than places, and never goes below zero lives", () => {
    const s = play(9, () => false);
    expect(s.slots).toHaveLength(SLOTS);
    expect(s.lives).toBe(0);
    expect(step(s, 16)).toBe(s);
    expect(modVerdict(s)).not.toBe("");
  });
});
