import { Grow } from "./Grow";
import { Stretch } from "./Stretch";

type Props = {
  yeah: number;
  meh: number;
  nah: number; // counts or percentages, either works
  /** Roughly how many times wider than tall the whole bar is. Only used to pick a good letter width. */
  shape?: number;
  className?: string;
};

export const percent = (part: number, whole: number) => Math.round((part / (whole || 1)) * 100);

/** The split of opinion, written as three words. The numbers are always given next to it as well. */
export function YeahNah({ yeah, meh, nah, shape = 10, className = "h-16" }: Props) {
  const total = yeah + meh + nah || 1;
  const parts = [
    { word: "YEAH", n: yeah, colour: "bg-yeah" },
    { word: "MEH", n: meh, colour: "bg-meh" },
    { word: "NAH", n: nah, colour: "bg-nah" },
  ];
  return (
    <Grow label={parts.map((p) => `${percent(p.n, total)}% ${p.word.toLowerCase()}`).join(", ")} className={className}>
      {parts.filter((p) => p.n > 0).map((p) => (
        <div key={p.word} className={`stretchy h-full min-w-0 overflow-hidden px-[1.1%] py-[1.1%] ${p.colour}`} style={{ width: `${(p.n / total) * 100}%` }}>
          {p.n / total > 0.04 && <Stretch word={p.word} widthToHeight={(p.n / total) * shape} />}
        </div>
      ))}
    </Grow>
  );
}

export function Numbers({ yeah, meh, nah }: Pick<Props, "yeah" | "meh" | "nah">) {
  const total = yeah + meh + nah || 1;
  // The middle number sits under the middle word, but never so far out that it runs into the others.
  const middle = Math.min(64, Math.max(36, ((yeah + meh / 2) / total) * 100));
  return (
    <p className="relative flex justify-between text-sm tabular-nums text-muted">
      <span>{percent(yeah, total)}% yeah</span>
      {meh > 0 && <span className="absolute -translate-x-1/2" style={{ left: `${middle}%` }}>{percent(meh, total)}% meh</span>}
      <span>{percent(nah, total)}% nah</span>
    </p>
  );
}
