import { yearLine } from "@/lib/year-line";

type Year = { year: number; yeah: number; posts: number };

const LEFT = 56, RIGHT = 510, TOP = 24, BOTTOM = 230;

/** The share saying yeah, by year. Hacker News only, so a new site joining can't look like a change of opinion. */
export function YearChart({ years }: { years: Year[] }) {
  const { points, pieces, missing } = yearLine(years, { left: LEFT + 26, right: RIGHT - 20, top: TOP, bottom: BOTTOM });
  const label = [...points.map((p) => `${p.year} ${p.share}% of ${p.posts} posts`), ...missing.map((m) => `${m.year} too few posts`)].sort().join(", ");

  return (
    <figure>
      <figcaption className="mb-3 text-muted">Share saying yeah, Hacker News only</figcaption>
      <svg role="img" aria-label={label} viewBox="0 0 520 288" className="block w-full text-[21px] sm:text-[15px]" fill="var(--text)">
        {[0, 50, 100].map((tick) => {
          const y = BOTTOM - (tick / 100) * (BOTTOM - TOP);
          return (
            <g key={tick}>
              <path d={`M${LEFT} ${y} L${RIGHT} ${y}`} stroke="var(--line)" />
              <text x="0" y={y + 5} fill="var(--muted)">{tick}%</text>
            </g>
          );
        })}
        {pieces.map(({ from, to, gap }) => (
          <path key={to.year} d={`M${from.x} ${from.y} L${to.x} ${to.y}`} stroke="var(--color-yeah)" strokeWidth={gap ? 3 : 5} strokeDasharray={gap ? "2 9" : undefined} strokeLinecap="round" />
        ))}
        {points.map((p, i) => (
          <g key={p.year} textAnchor="middle">
            <circle cx={p.x} cy={p.y} r="8" fill="var(--color-yeah)" stroke="var(--bg)" strokeWidth="3"><title>{`${p.year}: ${p.share}% of ${p.posts} posts`}</title></circle>
            {(i === 0 || i === points.length - 1) && <text x={p.x} y={p.y + (p.share < 50 ? 32 : -18)} fontWeight="700">{p.share}%</text>}
            <text x={p.x} y="256">{p.year}</text>
            <text x={p.x} y="280" className="text-[17px] sm:text-[13px]" fill="var(--muted)">{i === 0 ? `${p.posts} posts` : p.posts}</text>
          </g>
        ))}
        {missing.map((m) => (
          <g key={m.year} textAnchor="middle" fill="var(--muted)">
            <text x={m.x} y="256">{m.year}</text>
            <text x={m.x} y="280" className="text-[17px] sm:text-[13px]">too few</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
