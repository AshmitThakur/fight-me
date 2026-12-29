type Spot = { x: number; y: number };

const APART = 7.8; // percent. On the smallest phone that is just over 24 pixels, the least a finger needs
const SIDE_BY_SIDE = 45; // a dot with its label is about this wide

/**
 * Moves spots apart that are too close to tap. They only move up or down, and never past each other, so "higher is
 * louder" stays true. The exact numbers are in the table next to it.
 */
export function spread<T extends Spot>(spots: T[], lowest = 92): T[] {
  const placed: T[] = [];
  const near = (a: Spot, b: Spot) => Math.abs(a.x - b.x) < SIDE_BY_SIDE;
  for (const spot of [...spots].sort((a, b) => a.y - b.y)) {
    const above = placed.filter((p) => near(p, spot)).map((p) => p.y + APART);
    placed.push({ ...spot, y: Math.max(spot.y, ...above) });
  }
  // Pushed out at the bottom? Then go back up the same way.
  for (let i = placed.length - 1; i >= 0; i--) {
    const below = placed.slice(i + 1).filter((p) => near(p, placed[i])).map((p) => p.y - APART);
    placed[i] = { ...placed[i], y: Math.min(placed[i].y, lowest, ...below) };
  }
  return placed;
}
