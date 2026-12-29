import { DEBATES, pollLine } from "../debates";
import type { SuspectId } from "../lineup";
import { SOURCE_NAMES } from "../sources/types";
import { isClearChange } from "../stats";
import type { MapData, Side, SortedPost } from "./types";

type Counts = { yeah: number; meh: number; nah: number };
export type Card = { title: string; summary?: string; quote: string; posts: number; from: string; url?: string };
export type Flagged = { quote: string; kind: SuspectId; why: string; url?: string };
export type Year = { year: number; yeah: number; posts: number };

/** What the map page draws. Only numbers, quotes and links: the full posts stay on the server. */
export type MapView = {
  sample?: true;
  slug: string;
  claim: string;
  topic: string;
  heavy: boolean;
  counts: Counts;
  skipped: number; // read, but they took no side
  poll?: { text: string; url: string };
  tiers: { yeah?: Card; nah?: Card }[];
  flagged: { yeah: Flagged[]; nah: Flagged[] };
  middle: { title: string; text: string; urls: string[] }[];
  sources: (Counts & { name: string })[];
  years: Year[];
  change: "up" | "down" | "none";
  notes: string[];
  madeAt?: string;
};

const FEWEST_A_YEAR = 4;

function tally(posts: SortedPost[]): Counts {
  const n = (stance: SortedPost["stance"]) => posts.filter((p) => p.stance === stance).length;
  return { yeah: n("for"), meh: n("mixed"), nah: n("against") };
}

/** Opinion by year. Hacker News only: it is the one site we search year by year, so a change can't come from somewhere new. */
function byYear(posts: SortedPost[]): Year[] {
  const years = Map.groupBy(posts.filter((p) => p.source === "hn"), (p) => Number(p.postedAt.slice(0, 4)));
  const list = [...years].map(([year, mine]) => ({ year, yeah: mine.filter((p) => p.stance === "for").length, posts: mine.length })).sort((a, b) => a.year - b.year);
  const enough = list.filter((y) => y.posts >= FEWEST_A_YEAR);
  return enough.length >= 3 ? enough : [];
}

/** The older half of the years against the newer half. One odd year is not a trend. */
export function changeOver(years: Year[]): MapView["change"] {
  const half = Math.floor(years.length / 2);
  const sum = (list: Year[]) => list.reduce((s, y) => ({ yeah: s.yeah + y.yeah, posts: s.posts + y.posts }), { yeah: 0, posts: 0 });
  const before = sum(years.slice(0, half));
  const after = sum(years.slice(-half || years.length));
  if (!half || !isClearChange(before.yeah, before.posts, after.yeah, after.posts)) return "none";
  return after.yeah / after.posts > before.yeah / before.posts ? "up" : "down";
}

export function toView(map: MapData): MapView {
  const posts = map.posts.filter((p) => p.stance !== "none");
  const url = new Map(posts.map((p) => [p.id, p.url]));

  const cards = (side: Side): Card[] =>
    map.args.flatMap((arg, i) => {
      if (arg.side !== side) return [];
      const mine = posts.filter((p) => p.argument === i);
      const best = mine.find((p) => p.quote);
      return best ? [{ title: arg.title, summary: arg.summary, quote: best.quote!, posts: mine.length, from: SOURCE_NAMES[best.source], url: best.url }] : [];
    });
  const [yeah, nah] = [cards("for"), cards("against")];
  const slots = Math.min(yeah.length, nah.length) || Math.max(yeah.length, nah.length); // the same number for both sides, unless one side has nothing at all

  const tricks = (side: Side): Flagged[] => posts.flatMap((p) => (p.stance === side && p.trick && p.quote ? [{ quote: p.quote, kind: p.trick.kind, why: p.trick.why, url: p.url }] : []));
  const [bad, worse] = [tricks("for"), tricks("against")];
  const each = Math.min(bad.length, worse.length, 2); // always the same number for both sides

  const debate = DEBATES.find((d) => d.slug === map.slug || d.topic.toLowerCase() === map.search.toLowerCase());
  const years = byYear(posts);

  return {
    slug: map.slug,
    claim: map.claim,
    topic: map.search,
    heavy: map.heavy,
    counts: tally(posts),
    skipped: map.posts.length - posts.length,
    poll: debate && { text: `And everybody else? ${pollLine(debate)} ${debate.poll.asked}. ${debate.yeah}% said yeah${debate.slug === map.slug ? "" : ` to “${debate.claim}”`} and ${debate.nah}% said nah.`, url: debate.poll.url },
    tiers: Array.from({ length: slots }, (_, i) => ({ yeah: yeah[i], nah: nah[i] })),
    flagged: { yeah: bad.slice(0, each), nah: worse.slice(0, each) },
    middle: map.middle.map((m) => ({ title: m.title, text: m.text, urls: m.posts.flatMap((id) => url.get(id) ?? []).slice(0, 4) })),
    sources: [...Map.groupBy(posts, (p) => p.source)].map(([source, mine]) => ({ name: SOURCE_NAMES[source], ...tally(mine) })),
    years,
    change: changeOver(years),
    notes: map.notes,
    madeAt: map.madeAt,
  };
}
