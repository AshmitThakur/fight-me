import type { MapView } from "./map/view";

/**
 * A made-up map, so there is always one to look at. It is labelled as a sample on the page. The design was made
 * with this before the first real map existed, and it has the same type as a real one, so it can't fall behind.
 */
export const SAMPLE_SLUG = "sample";

export const SAMPLE_MAP: MapView = {
  sample: true,
  slug: SAMPLE_SLUG,
  heavy: false,
  skipped: 0,
  change: "none",
  notes: [],
  claim: "Politicians should retire at 65",
  topic: "politicians age limit",
  counts: { yeah: 74, meh: 16, nah: 53 },
  // This one is real. Every map will show a poll next to the posts when there is one.
  poll: {
    text: "And everyone else? 79% of US adults want an age limit for politicians in Washington, says Pew Research Center (2023).",
    url: "https://www.pewresearch.org/short-reads/2023/10/04/most-americans-favor-maximum-age-limits-for-federal-elected-officials-supreme-court-justices/",
  },
  flagged: {
    yeah: [{ quote: "Every old politician is clueless about tech, everyone knows this.", kind: "receipt", why: "\"Everyone knows\" is not a source." }],
    nah: [{ quote: "OK but what about all the young politicians who mess up?", kind: "bus", why: "Bad young politicians don't answer the question about old ones." }],
  },
  tiers: [
    {
      yeah: { title: "Other jobs have a finish line", quote: "Most jobs make you stop at some point. Running a country should not be the exception.", posts: 27, from: "Hacker News" },
      nah: { title: "That is what elections are for", quote: "If voters want a 70-year-old, that is their call. Nobody needs a birthday rule.", posts: 22, from: "Bluesky" },
    },
    {
      yeah: { title: "They won't live with the results", quote: "They are voting on a future they will not be around for.", posts: 19, from: "Bluesky" },
      nah: { title: "Experience is worth something", quote: "You would throw out the good ones along with the bad ones.", posts: 15, from: "Hacker News" },
    },
    {
      yeah: { title: "It makes room for new people", quote: "Nobody new gets in if nobody ever leaves.", posts: 14, from: "Hacker News" },
      nah: { title: "It's age discrimination", quote: "We ban this in hiring. Why would it be fine here?", posts: 9, from: "Bluesky" },
    },
  ],
  middle: [
    { title: "Check fitness, not birthdays", text: "Both sides like regular health checks that are made public.", urls: [] },
    { title: "Limit terms instead of age", text: "Both sides see it as a way to make room for new people.", urls: [] },
  ],
  sources: [
    { name: "Bluesky", yeah: 31, meh: 8, nah: 22 },
    { name: "Hacker News", yeah: 43, meh: 8, nah: 31 },
  ],
  years: [
    { year: 2021, yeah: 5, posts: 12 },
    { year: 2022, yeah: 6, posts: 13 },
    { year: 2023, yeah: 7, posts: 14 },
    { year: 2024, yeah: 9, posts: 15 },
    { year: 2025, yeah: 8, posts: 14 },
    { year: 2026, yeah: 8, posts: 14 },
  ],
};
