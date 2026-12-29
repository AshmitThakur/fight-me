import type { PhotoId } from "./photos";
import type { GameId, Progress } from "./progress";

export type Game = { id: GameId; href: string; name: string; line: string; photo: PhotoId; best: (n: number) => string };

export const GAMES: Game[] = [
  { id: "fight", href: "/fight", name: "Pick a fight", line: "Out-argue eight animals. One of them beat an army.", photo: "duck", best: (n) => (n ? `${n} of 8 beaten` : "beaten by a duck") },
  { id: "mod", href: "/mod", name: "Mod for a minute", line: "Delete the bad arguments before they get likes.", photo: "clerks", best: (n) => `${n} points` },
  { id: "guess", href: "/guess", name: "Guess the public", line: "Drag the word to guess the poll.", photo: "voters", best: (n) => `${n} off` },
  { id: "higher", href: "/higher", name: "Higher or lower", line: "Which claim did more people like? One mistake ends it.", photo: "audience", best: (n) => `${n} in a row` },
  { id: "lineup", href: "/lineup", name: "The line-up", line: "Someone is arguing badly. Find out who.", photo: "owl", best: (n) => `${n} out of 5` },
  { id: "timeline", href: "/timeline", name: "Time machine", line: "Put strange history in the right order.", photo: "switch", best: (n) => `${n} out of 5` },
  { id: "lore", href: "/lore", name: "Real or cap?", line: "Six strange stories. Two are made up.", photo: "dog", best: (n) => `${n} out of 6` },
];

/** What to play after this one: a game you have never finished if there is one, and otherwise simply the next in line. */
export function nextGame(current: GameId, best: Progress["best"]): Game {
  const at = GAMES.findIndex((g) => g.id === current);
  const others = [...GAMES.slice(at + 1), ...GAMES.slice(0, at)];
  return others.find((g) => best[g.id] === undefined) ?? others[0];
}
