import { expect, it } from "vitest";
import { GAMES, nextGame } from "./arcade";

it("sends you to a game you have never played, starting with the next in line", () => {
  expect(nextGame("lineup", { lineup: 3 }).id).toBe("timeline");
  expect(nextGame("lineup", { lineup: 3, timeline: 2, lore: 1 }).id).toBe("fight");
});
it("goes round in a circle when you have played them all", () => {
  const best = Object.fromEntries(GAMES.map((g) => [g.id, 1]));
  let at = GAMES[0];
  const seen = GAMES.map(() => (at = nextGame(at.id, best)).id);
  expect(new Set(seen).size).toBe(GAMES.length);
});
