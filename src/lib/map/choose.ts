import type { Post } from "../sources/types";

/**
 * Picks at most `max` posts, with every site getting an equal turn. Without this, Hacker News would fill the map,
 * because its search gives the most. Within Hacker News the years take turns too, so no year is left out.
 */
export function choose(posts: Post[], max: number): Post[] {
  const sites = [...Map.groupBy(posts, (p) => p.source).values()].map((site) => takeTurns([...Map.groupBy(site, (p) => (p.source === "hn" ? p.postedAt.slice(0, 4) : "")).values()]));
  return takeTurns(sites).slice(0, max);
}

/** [[a1, a2, a3], [b1]] becomes [a1, b1, a2, a3]. */
function takeTurns<T>(groups: T[][]): T[] {
  const longest = Math.max(0, ...groups.map((g) => g.length));
  return Array.from({ length: longest }, (_, i) => groups.flatMap((g) => (i < g.length ? [g[i]] : []))).flat();
}
