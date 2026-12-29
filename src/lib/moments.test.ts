import { expect, it } from "vitest";
import { gapName, MOMENTS } from "./moments";

it("names every gap in the timeline", () => {
  const line = MOMENTS.filter((m) => [1932, 1969, 2011].includes(m.year));
  expect([0, 1, 2, 3].map((gap) => gapName(line, gap))).toEqual(["Before 1932", "Between 1932 and 1969", "Between 1969 and 2011", "After 2011"]);
});
