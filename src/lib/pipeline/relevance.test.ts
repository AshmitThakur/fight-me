import { describe, expect, it } from "vitest";
import { findTopic, partAbout } from "./relevance";

it.each([
  ["nuclear power", "Nuclear power is the only clean energy we can build fast enough.", true],
  ["nuclear power", "Private ownership of nuclear weapons is simply too much power for one person.", false],
  ["pineapple pizza", "Honestly, pineapple belongs on pizza and I will not be taking questions.", true],
  ["pineapple pizza", "I had pineapple for breakfast. Much later that evening we all went out for some pizza.", false],
  ["ban phones in schools", "Our school banned phones last year and lunch got loud again.", true],
  ["ban phones", "The bank called my phone again.", false],
  ["compulsory voting", "Voting should be compulsory, like it is in Australia.", true],
  ["voting age 16", "Lower the voting age to 16 already.", true],
  ["gun control", "We need to control guns better than this.", true],
  ["school phone ban", "Nothing here but https://example.com/school-phone-ban-works to read.", false],
  ["the", "Anything at all.", true],
])("%s / %s", (topic, text, about) => {
  expect(findTopic(topic, text) !== -1).toBe(about);
});

describe("the part of a long post that matters", () => {
  const ABOUT = "Ban phones in schools, because nobody can learn next to a slot machine.";
  const other = (n: number) => Array.from({ length: n }, (_, i) => `Sentence ${i} is about something else entirely.`).join(" ");
  it("is found at the end, in the middle and at the start", () => {
    for (const [before, after] of [[60, 0], [30, 30], [0, 60]]) {
      const part = partAbout("ban phones schools", `${other(before)} ${ABOUT} ${other(after)}`.trim(), 700);
      expect(part).toContain(ABOUT);
      expect(part.length).toBeLessThanOrEqual(700);
      expect(part.length).toBeGreaterThan(550); // and as much around it as fits
      expect([part.startsWith("…"), part.endsWith("…")]).toEqual([before > 0, after > 0]);
    }
  });
  it("keeps short posts as they are", () => expect(partAbout("phones", ABOUT, 700)).toBe(ABOUT));
  it("survives a post without a single full stop", () => {
    const part = partAbout("ban phones", `${"word ".repeat(400)}ban phones ${"word ".repeat(400)}`, 700);
    expect(part).toContain("ban phones");
    expect(part.length).toBeLessThanOrEqual(700);
  });
});
