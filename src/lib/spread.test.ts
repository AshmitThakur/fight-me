import * as fc from "fast-check";
import { expect, it } from "vitest";
import { spread } from "./spread";

const spot = fc.record({ x: fc.double({ min: 8, max: 88, noNaN: true }), y: fc.double({ min: 17, max: 83, noNaN: true }) });

it("keeps dots far enough apart to tap, inside the square, and in the same order", async () => {
  await fc.assert(
    fc.property(fc.array(spot, { maxLength: 9 }), (spots) => {
      const out = spread(spots.map((s, id) => ({ ...s, id })));
      expect(out).toHaveLength(spots.length);
      for (const a of out) {
        expect(a.x).toBe(spots[a.id].x);
        expect(a.y).toBeGreaterThan(5);
        expect(a.y).toBeLessThanOrEqual(92);
        for (const b of out) if (a !== b && Math.abs(a.x - b.x) < 45) {
          expect(Math.abs(a.y - b.y)).toBeGreaterThan(7.7);
          if (spots[a.id].y < spots[b.id].y) expect(a.y).toBeLessThan(b.y);
        }
      }
    }),
    { numRuns: 1500 },
  );
});
it("leaves dots alone that have enough space", () => {
  const spots = [{ x: 20, y: 20 }, { x: 80, y: 21 }, { x: 50, y: 60 }];
  expect(spread(spots)).toEqual(spots);
});
