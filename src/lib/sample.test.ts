import { expect, it } from "vitest";
import { changeOver } from "./map/view";
import { SAMPLE_MAP as map } from "./sample";

it("has sample numbers that add up", () => {
  const sum = (stance: "yeah" | "meh" | "nah") => map.sources.reduce((n, s) => n + s[stance], 0);
  expect({ yeah: sum("yeah"), meh: sum("meh"), nah: sum("nah") }).toEqual(map.counts);
  expect(changeOver(map.years)).toBe(map.change);
  const hn = map.sources[1];
  expect(map.years.reduce((n, y) => n + y.posts, 0)).toBe(hn.yeah + hn.meh + hn.nah);
  expect(map.years.reduce((n, y) => n + y.yeah, 0)).toBe(hn.yeah);
});
