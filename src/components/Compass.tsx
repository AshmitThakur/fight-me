import Link from "next/link";
import { ON_COMPASS, splitness, type Debate } from "@/lib/debates";
import type { Loudness } from "@/lib/loudness";
import { spread } from "@/lib/spread";

const between = (low: number, high: number, n: number) => Math.min(high, Math.max(low, n));

/**
 * Where a debate sits, in percent of the square. Across: how evenly people split, from 60 to 100.
 * Up: how many comments it got. Each step up the scale means ten times more, or one huge debate would
 * squash all the others at the bottom. Dots stay clear of the edges, where the corner names are.
 */
export function place(debate: Debate, comments: number): { x: number; y: number } {
  const loud = between(0, 1, (Math.log10(Math.max(1, comments)) - 1.2) / 2.5); // about 16 comments to 5,000
  return {
    x: 8 + between(0, 1, (splitness(debate) - 60) / 40) * 80,
    y: 83 - loud * 66,
  };
}

const CORNERS = [
  { words: "One side brought friends", colour: "bg-meh text-ink", at: "left-[4%] top-[4%]" },
  { words: "Group chat meltdown", colour: "bg-yeah text-ink", at: "right-[4%] top-[4%] text-right" },
  { words: "Touching grass", colour: "bg-raised", at: "bottom-[4%] left-[4%]" },
  { words: "Split but polite", colour: "bg-nah text-ink", at: "bottom-[4%] right-[4%] text-right" },
];

/** The political compass meme, except that it rates the debates and not the people in them. */
export function Compass({ counts }: { counts: Loudness["counts"] }) {
  return (
    <figure>
      <div className="relative aspect-square">
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          {CORNERS.map(({ words, colour, at }) => (
            <div key={words} className={`relative ${colour}`}>
              <span className={`display absolute max-w-[8em] text-[clamp(1rem,1.9vw,1.45rem)] ${at}`}>{words}</span>
            </div>
          ))}
        </div>
        {spread(ON_COMPASS.map((debate) => ({ debate, ...place(debate, counts[debate.slug]) }))).map(({ debate, x, y }) => {
          const left = x % 50 > 22; // past the middle of its corner, so the label goes on the inside
          const onColour = x > 50 || y < 50; // only the bottom left corner follows the theme
          return (
            <Link
              key={debate.slug}
              href={`/debate/${debate.slug}`}
              aria-label={`${debate.compass.short}: ${debate.claim}`}
              className={`absolute flex min-h-6 -translate-y-1/2 items-center gap-2 text-[13px] font-semibold leading-none underline-offset-4 hover:underline sm:text-[15px] ${left ? "flex-row-reverse" : ""} ${onColour ? "text-ink" : ""}`}
              style={{ top: `${y}%`, ...(left ? { right: `calc(${100 - x}% - 7px)` } : { left: `calc(${x}% - 7px)` }) }}
            >
              <span className="size-3.5 shrink-0 rounded-full bg-current" />
              {debate.compass.short}
            </Link>
          );
        })}
      </div>
      <figcaption className="mt-3 flex justify-between text-sm text-muted">
        <span>Mostly one side</span>
        <span>Higher is louder</span>
        <span>Split in half</span>
      </figcaption>
    </figure>
  );
}
