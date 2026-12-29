import { describe, expect, it } from "vitest";
import { bingoVerdict, playBingo, SIZE } from "./bingo";

const play = (...texts: string[]) => playBingo(texts.map((text) => ({ text })));
const count = (label: string, ...texts: string[]) => play(...texts).squares.find((s) => s.label === label)!.count;

describe("argument bingo", () => {
  it("has a full board", () => {
    expect(play().squares).toHaveLength(SIZE * SIZE);
  });
  it("counts posts, not how often one post says it", () => {
    expect(count("What about...", "What about trains? What about buses?", "whatabout planes")).toBe(2);
  });
  it("understands curly quotes", () => {
    expect(count("So you're saying...", "So you\u2019re saying we should ban lunch")).toBe(1);
  });
  it("isn't fooled by normal sentences", () => {
    expect(play("The source of the river is in the hills. It costs 19840 rupees. I actually like it.").hits).toBe(0);
  });
  it("finds a full row", () => {
    const board = play("What about cost? Do your own research, it's common sense. Literally 1984.");
    expect(board.lines).toBe(1);
    expect(bingoVerdict(board)).toMatch(/^BINGO/);
  });
  it("has nothing to say about no posts", () => {
    expect(bingoVerdict(play())).toMatch(/manners/);
  });
});
