type Year = { year: number; yeah: number; posts: number };
export type Box = { left: number; right: number; top: number; bottom: number };

/**
 * Where each year goes on the chart. A year we have too few posts for leaves a gap as wide as a year, and the line
 * across it is a separate, dashed piece. Without that, 2023 and 2025 would look like neighbours.
 */
export function yearLine(years: Year[], box: Box) {
  const [first, last] = [years[0]?.year ?? 0, years.at(-1)?.year ?? 0];
  const step = (box.right - box.left) / Math.max(1, last - first);
  const points = years.map((y) => {
    const share = Math.round((y.yeah / y.posts) * 100);
    return { ...y, share, x: box.left + (y.year - first) * step, y: box.bottom - (share / 100) * (box.bottom - box.top) };
  });
  const pieces = points.slice(1).map((to, i) => ({ from: points[i], to, gap: to.year - points[i].year > 1 }));
  const missing = Array.from({ length: Math.max(0, last - first) }, (_, i) => first + i).filter((year) => !years.some((y) => y.year === year)).map((year) => ({ year, x: box.left + (year - first) * step }));
  return { points, pieces, missing };
}
