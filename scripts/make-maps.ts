/**
 * Makes the maps of our own debates ahead of time, so visitors don't have to wait: npm run make-maps
 * Only 5 of them: npm run make-maps -- 5. Maps that are less than a week old are skipped, so you can run it again.
 */
import { createAsk, type Call } from "../src/lib/ai/ask";
import { embedClaim } from "../src/lib/ai/embed";
import { DEBATES } from "../src/lib/debates";
import { makeMap, type MapEvent } from "../src/lib/map/make-map";
import { getStore } from "../src/lib/map/store";
import { fetchPosts } from "../src/lib/pipeline/fetch-posts";

const PAUSE_MS = 30_000; // free plans count requests per minute, and one map needs about 7

async function main() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) throw new Error("This needs the database. Put SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.");
  const store = { ...getStore(), count: async () => 0 }; // the daily limit is for visitors
  let left = Number(process.argv[2] ?? DEBATES.length);
  let failedInARow = 0;

  for (const debate of DEBATES) {
    if (left <= 0) break;
    if (await store.load(debate.slug, true)) continue;
    const calls: Call[] = [];
    let last: MapEvent | undefined;
    await makeMap({ debate: debate.slug }, { ask: createAsk({ onCall: (c) => calls.push(c), pause: 20_000 }), calls, store, fetchPosts, embed: embedClaim, visitor: "script", emit: (event) => (last = event) });
    left--;
    if (last?.type === "map") {
      const { yeah, meh, nah } = last.map.counts;
      console.log(`OK    ${debate.claim}: ${yeah} yeah, ${meh} meh, ${nah} nah. ${calls.length} AI requests${last.saved ? "" : ", but NOT SAVED"}`);
      failedInARow = 0;
    } else {
      console.log(`SKIP  ${debate.claim}: ${last?.type === "problem" ? last.text : "nothing came back"}`);
      if (++failedInARow === 4) throw new Error("Four in a row didn't work, so something bigger is wrong. Try npm run doctor.");
    }
    if (left > 0) await new Promise((done) => setTimeout(done, PAUSE_MS));
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
