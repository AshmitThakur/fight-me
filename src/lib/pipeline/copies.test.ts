import { expect, it } from "vitest";
import { overlap, phrases } from "./copies";

it("measures how much two texts share, worked out by hand", () => {
  // Three-word runs: "a b c", "b c d", "c d e" and "b c d", "c d e", "d e f". Two shared, four different ones.
  expect(overlap(phrases("a b c d e"), phrases("b c d e f"))).toBe(2 / 4);
  expect(overlap(phrases("the same words here"), phrases("The SAME words, here!"))).toBe(1);
  expect(overlap(phrases("one two three four"), phrases("five six seven eight"))).toBe(0);
});
it("compares very short texts whole", () => {
  expect([...phrases("two words")]).toEqual(["two words"]);
  expect(overlap(phrases("two words"), phrases("two words"))).toBe(1);
  expect(overlap(phrases(""), phrases("something"))).toBe(0);
});
