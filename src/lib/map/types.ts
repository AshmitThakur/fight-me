import type { SuspectId } from "../lineup";
import type { Post } from "../sources/types";

export type Stance = "for" | "against" | "mixed" | "none";
export type Side = "for" | "against";

/** A post after sorting. `quote` is always an exact piece of `text`. */
export type SortedPost = Post & {
  stance: Stance;
  quote: string | null;
  trick: { kind: SuspectId; why: string } | null;
  argument: number | null; // its place in MapData.args
};
export type Argument = { side: Side; title: string; summary: string };
export type Middle = { title: string; text: string; posts: string[] };

/** Everything we know about one map. The pipeline makes it and the database stores it. The page gets a MapView. */
export type MapData = {
  slug: string;
  claim: string;
  search: string; // the words we searched for
  heavy: boolean; // no jokes
  posts: SortedPost[];
  args: Argument[]; // strongest first, for each side
  middle: Middle[];
  notes: string[]; // "Lemmy wasn't answering"
  madeAt: string;
};
