/**
 * Gives the AI the posts you sorted by hand and counts how often it agrees with you: npm run eval
 * Then it turns every claim around and checks that the answers turn around too. About 10 AI requests.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createAsk, type Call } from "../src/lib/ai/ask";
import { findDebate } from "../src/lib/debates";
import { mirror, readLabels, score, STANCES, TESTS, type Label, type Pair, type Report } from "../src/lib/eval";
import { sortPosts } from "../src/lib/map/sort";
import type { SortedPost, Stance } from "../src/lib/map/types";

const LABELS = "eval/labels.jsonl";
const REPORT = "eval/report.json";
const NAMES = { for: "yeah", against: "nah", mixed: "meh", none: "no side" };
const whole = (share: number) => `${Math.round(share * 100)}%`;

async function main() {
  const labels = existsSync(LABELS) ? readLabels(readFileSync(LABELS, "utf8")) : [];
  if (labels.length < 30) throw new Error(`You sorted ${labels.length} posts. Run "npm run label" until you have at least 30.`);

  const calls: Call[] = [];
  const ask = createAsk({ onCall: (c) => calls.push(c), pause: 20_000 });
  const pairs: Pair[] = [];
  const first: Stance[] = [];
  const second: Stance[] = [];
  const wrong: { label: Label; guess: Stance }[] = [];
  const quotes = { asked: 0, real: 0 };

  for (const [slug, mine] of Map.groupBy(labels, (l) => l.slug)) {
    const debate = findDebate(slug);
    const test = TESTS.find((t) => t.slug === slug);
    if (!debate || !test) continue;
    console.log(`Sorting ${mine.length} posts about "${debate.claim}", then about the opposite`);
    const posts = mine.map((l) => ({ id: l.url, source: l.source, url: l.url, text: l.text, postedAt: "2026-01-01T00:00:00.000Z" }));
    const sort = async (claim: string) => new Map((await sortPosts(claim, posts, ask)).posts.map((p): [string, SortedPost] => [p.id, p]));
    const [there, back] = [await sort(debate.claim), await sort(test.opposite)];
    for (const label of mine) {
      const said = there.get(label.url);
      if (!said) continue;
      pairs.push({ truth: label.label, guess: said.stance });
      if (said.stance !== label.label) wrong.push({ label, guess: said.stance });
      if (said.stance !== "none") {
        quotes.asked++;
        if (said.quote) quotes.real++;
      }
      const turned = back.get(label.url);
      if (turned) {
        first.push(said.stance);
        second.push(turned.stance);
      }
    }
  }

  const result = score(pairs);
  const turn = mirror(first, second);
  const report: Report = { ...result, madeAt: new Date().toISOString(), models: [...new Set(calls.map((c) => c.model))], lost: labels.length - pairs.length, quotes, mirror: turn };
  writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`);

  console.log(`\nRight: ${result.right} of ${result.posts}, ${whole(result.accuracy)} (probably between ${whole(result.low)} and ${whole(result.high)})`);
  console.log(`Always giving the most common answer: ${whole(result.baseline)}`);
  console.log(`F1, the average over the four kinds: ${result.f1.toFixed(2)}`);
  console.log(`Got it completely backwards: ${result.opposite}`);
  console.log(`Quotes that were really in the post: ${quotes.real} of ${quotes.asked}`);
  console.log(`Turned around with the claim: ${turn.turned} of ${turn.posts}. Said the same for both claims: ${turn.same}`);
  console.log("\nRows are your answers, columns are the AI's:");
  console.table(Object.fromEntries(STANCES.map((truth, i) => [NAMES[truth], Object.fromEntries(STANCES.map((guess, j) => [NAMES[guess], result.table[i][j]]))])));
  console.log("Where you disagree (read these, sometimes it's you):\n");
  for (const { label, guess } of wrong.slice(0, 15)) console.log(`You: ${NAMES[label.label]}. AI: ${NAMES[guess]}. ${findDebate(label.slug)!.claim}\n  ${label.text.replace(/\s+/g, " ").slice(0, 160)}\n  ${label.url}\n`);
  console.log(`Saved in ${REPORT}. The About page shows it from now on.\n`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
