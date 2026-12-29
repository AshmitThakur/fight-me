/**
 * Argument bingo: the lines that turn up in every online argument, on every side. We look for them in the posts we
 * just read. It counts how often, and never says who.
 */
const SQUARES: [label: string, pattern: RegExp][] = [
  ["What about...", /\bwhat ?about\b/i],
  ["Do your own research", /\bdo (your|ur) (own )?(research|homework)\b/i],
  ["It's common sense", /\bcommon sense\b/i],
  ["Literally 1984", /\b(literally )?1984\b|\borwell/i],
  ["So you're saying...", /\bso (you're|you are|youre) saying\b/i],
  ["Source?", /\bsource\s*\?|\bcitation needed\b|\bgot a source\b/i],
  ["As a (job)...", /\bas an? (parent|father|mother|dad|mom|mum|teacher|student|doctor|nurse|engineer|developer|scientist|lawyer|voter|taxpayer|veteran)\b/i],
  ["Follow the money", /\bfollow the money\b/i],
  ["Slippery slope", /\bslippery slope\b/i],
  ["Big (industry)", /\bbig (pharma|oil|tech|tobacco|ag|media|nuclear|solar|food|government)\b/i],
  ["Actually,", /\b(well,? )?actually,/i],
  ["Both sides", /\bboth sides\b/i],
  ["Nobody talks about this", /\b(nobody|no ?one)('s| is)? (ever )?talk(s|ing)? about\b/i],
  ["Straw man", /\bstraw ?m[ae]n\b/i],
  ["Think of the children", /\bthink (of|about) the (children|kids)\b/i],
  ["Wake up", /\bwake up\b|\bsheeple\b/i],
];
export const SIZE = 4;

export type Bingo = { squares: { label: string; count: number }[]; hits: number; lines: number };

export function playBingo(posts: { text: string }[]): Bingo {
  const squares = SQUARES.map(([label, pattern]) => ({
    label,
    count: posts.filter((p) => pattern.test(p.text.replace(/[\u2018\u2019]/g, "'"))).length, // phones type curly quotes
  }));
  const hit = (row: number, col: number) => squares[row * SIZE + col].count > 0;
  const n = [...Array(SIZE).keys()];
  const all = [
    ...n.map((r) => n.every((c) => hit(r, c))),
    ...n.map((c) => n.every((r) => hit(r, c))),
    n.every((i) => hit(i, i)),
    n.every((i) => hit(i, SIZE - 1 - i)),
  ];
  return { squares, hits: squares.filter((s) => s.count).length, lines: all.filter(Boolean).length };
}

export function bingoVerdict({ hits, lines }: Bingo): string {
  if (lines) return "BINGO. Log off, everyone.";
  if (hits >= 6) return "So close. Give it one more family dinner.";
  if (hits >= 1) return "Surprisingly civil. Suspicious.";
  return "Nothing. These people have manners.";
}
