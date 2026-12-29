import { expect, it } from "vitest";
import { barSvg } from "./share-picture";

it("draws each side as wide as its share, and leaves out words that wouldn't fit", () => {
  const svg = barSvg({ yeah: 45, meh: 2, nah: 53 });
  expect([...svg.matchAll(/<rect x="([\d.]+)"/g)].map((m) => Math.round(Number(m[1])))).toEqual([0, 540, 564]);
  expect(svg.match(/<path/g)).toHaveLength(2);
});
