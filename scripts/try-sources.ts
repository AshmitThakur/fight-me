/** Prints real posts about a topic: npm run try -- "nuclear power" */
import { fetchPosts } from "../src/lib/pipeline/fetch-posts";
import { SOURCE_NAMES } from "../src/lib/sources/types";
import { shorten } from "../src/lib/text";

async function main() {
  const topic = process.argv.slice(2).join(" ") || "nuclear power";
  const { posts, reports, dropped } = await fetchPosts(topic);

  console.log(`\n"${topic}"\n`);
  for (const r of reports) {
    console.log(`${SOURCE_NAMES[r.source]}: ${r.problem ?? `${r.found} posts`}${r.note ? `, ${r.note}` : ""} (${r.ms} ms)`);
  }
  console.log(`After cleaning: ${posts.length} posts. Dropped: ${dropped.short} too short, ${dropped.offTopic} off topic, ${dropped.copies} copies, ${dropped.samePerson} extra posts by one person\n`);

  // Ten from each source, so all of them can be checked.
  for (const source of ["bluesky", "hn", "lemmy"] as const) {
    for (const post of posts.filter((p) => p.source === source).slice(0, 10)) {
      console.log(`[${post.postedAt.slice(0, 10)}] ${shorten(post.text.replaceAll("\n", " "), 160)}\n  ${post.url}\n`);
    }
  }
}

main();
