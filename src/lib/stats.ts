const Z = 1.96; // covers 95 cases out of 100

/**
 * How far a share could be off because we only read some of the posts, in points from 0 to 100. This is the
 * Wilson interval. The simple formula says "0% plus or minus 0" when 0 of 5 people agree, and this one doesn't.
 */
export function likelyRange(count: number, total: number): { low: number; high: number } {
  if (!total) return { low: 0, high: 100 };
  const p = count / total;
  const z2 = Z * Z;
  const middle = p + z2 / (2 * total);
  const spread = Z * Math.sqrt((p * (1 - p)) / total + z2 / (4 * total * total));
  const scale = 100 / (1 + z2 / total);
  return { low: Math.max(0, (middle - spread) * scale), high: Math.min(100, (middle + spread) * scale) };
}

/**
 * Is the gap between yeah and nah bigger than luck? Both shares come from the same posts, so when one goes up
 * the other tends to go down, and the error of the gap has to include that.
 */
export function isClearGap(yeah: number, nah: number, total: number): boolean {
  if (!total) return false;
  const [p, q] = [yeah / total, nah / total];
  return Math.abs(p - q) > Z * Math.sqrt((p + q - (p - q) ** 2) / total);
}

/** Did the share really change between two groups of posts, or could it be luck? The usual test for two percentages. */
export function isClearChange(yeahBefore: number, before: number, yeahAfter: number, after: number): boolean {
  if (!before || !after) return false;
  const together = (yeahBefore + yeahAfter) / (before + after);
  const error = Math.sqrt(together * (1 - together) * (1 / before + 1 / after));
  return error > 0 && Math.abs(yeahAfter / after - yeahBefore / before) > Z * error;
}
