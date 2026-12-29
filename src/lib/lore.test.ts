import { describe, expect, it } from "vitest";
import { dealRound, LORE, ROUND_SIZE } from "./lore";

describe("the lore cards", () => {
  it("each have their own id and a secure link to a source", () => {
    expect(new Set(LORE.map((l) => l.id)).size).toBe(LORE.length);
    for (const l of LORE) expect(new URL(l.url).protocol, l.id).toBe("https:");
  });
});

describe("dealRound", () => {
  it("gives six different cards, two of them made up", () => {
    for (let round = 0; round < 20; round++) {
      const cards = dealRound(round);
      expect(new Set(cards.map((c) => c.id)).size).toBe(ROUND_SIZE);
      expect(cards.filter((c) => !c.real)).toHaveLength(2);
    }
  });

  it("deals the same round twice, and new cards in the next one", () => {
    expect(dealRound(3)).toEqual(dealRound(3));
    const first = new Set(dealRound(0).map((c) => c.id));
    expect(dealRound(1).filter((c) => first.has(c.id))).toHaveLength(0);
  });
});
