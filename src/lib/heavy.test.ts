import { describe, expect, it } from "vitest";
import { isHeavy } from "./heavy";

describe("no jokes about", () => {
  // Real lines from Wikipedia, Hacker News and Lemmy on 28 December 2026.
  it.each([
    "The passenger ferry Norman Atlantic caught fire in the Adriatic Sea, killing an estimated 28 people.",
    "A suicide bomber attacked a procession in Karachi, Pakistan, causing 43 deaths.",
    "USA attacks Cuba",
    "U.S. Has Launched Military Strike on Cuba",
    "A coal mine explosion in West Bengal, India, leaves at least 50 people dead.",
    "A filmmaker was imprisoned for subversion after a secret trial.",
    "Cold War",
  ])("%s", (text) => expect(isHeavy(text)).toBe(true));

  it("looks at every text it gets", () => {
    expect(isHeavy("It was identified fifteen months later.", "Murder of a woman")).toBe(true);
  });
  it.each([
    "Netflix released Black Mirror: Bandersnatch, its first interactive content for adults.",
    "PlayStation's new policy allows AI training on players' data and lists no opt out",
    "If AI is so good, why is no one using it?",
    "nuclear power",
    "Westward expansion, wardrobes and software", // "war" only counts as a whole word
  ])("but jokes are fine about: %s", (text) => expect(isHeavy(text)).toBe(false));
});
