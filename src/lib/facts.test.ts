import { expect, it } from "vitest";
import { FACTS } from "./facts";
import { LORE } from "./lore";

it("has facts with a source, a photo of their own, and no copies", () => {
  expect(FACTS.length).toBeGreaterThanOrEqual(20);
  for (const key of ["says", "url", "photo"] as const) expect(new Set(FACTS.map((f) => f[key])).size, key).toBe(FACTS.length);
  for (const f of FACTS) {
    expect(f.url).toMatch(/^https:\/\//);
    expect(f.says.length, f.says).toBeLessThanOrEqual(100);
    expect(f.more.length, f.says).toBeLessThanOrEqual(190);
  }
});
it("doesn't give away the answers of Real or cap?", () => {
  const pages = new Set(LORE.map((l) => l.url));
  expect(FACTS.filter((f) => pages.has(f.url))).toEqual([]);
});
