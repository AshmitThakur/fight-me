/**
 * Gives the AI the posts you sorted by hand and counts how often it agrees with you.
 *
 *   npm run eval              the practice posts. Run it as often as you like, and improve the prompts with it.
 *   npm run eval -- --final   the posts kept aside. Once, at the very end. After that, don't touch the prompts.
 *
 * It also turns every claim around and checks that the answers turn around too. About 10 AI requests.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createAsk, type Call } from "../src/lib/ai/ask";
import { findDebate } from "../src/lib/debates";
import { GOAL, mirror, readLabels, score, STANCES, TESTS, type Label, type Pair, type Report, type Reports } from "../src/lib/eval";
import { PROMPT_ID, sortPosts } from "../src/lib/map/sort";
import type { SortedPost, Stance } from "../src/lib/map/types";

const LABELS = "eval/labels.jsonl";
const REPORT = "eval/report.json";
const NAMES = { for: "yeah", against: "nah", mixed: "meh", none: "no side" };
const whole = (share: number) => `${Math.round(share * 100)}%`;

/**
 * The AI gets all 20 posts of a debate at once, because that is how a real map works, and six at a time would be easier.
 * Only the posts in this test are counted. About the others we say nothing.
 */
async function measure(all: Label[], final: boolean) {
  const calls: Call[] = [];
  const ask = createAsk({ onCall: (c) => calls.push(c), pause: 20_000 });
  const pairs: Pair[] = [];
  const first: Stance[] = [];
  const second: Stance[] = [];
  const wrong: { label: Label; guess: Stance }[] = [];
  const quotes = { asked: 0, real: 0 };

  for (const [slug, mine] of Map.groupBy(all, (l) => l.slug)) {
    const debate = findDebate(slug);
    const test = TESTS.find((t) => t.slug === slug);
    if (!debate || !test) continue;
    const counted = mine.filter((l) => l.aside === final);
    console.log(`Sorting the posts about "${debate.claim}", then about the opposite`);
    const posts = mine.map((l) => ({ id: l.url, source: l.source, url: l.url, text: l.text, postedAt: "2026-01-01T00:00:00.000Z" }));
    const sort = async (claim: string) => new Map((await sortPosts(claim, posts, ask)).posts.map((p): [string, SortedPost] => [p.id, p]));
    const [there, back] = [await sort(debate.claim), await sort(test.opposite)];
    for (const label of counted) {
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
  const report: Report = { ...score(pairs), prompt: PROMPT_ID, madeAt: new Date().toISOString(), models: [...new Set(calls.map((c) => c.model))].filter((m) => m !== "none"), lost: all.filter((l) => l.aside === final).length - pairs.length, quotes, mirror: mirror(first, second) };
  return { report, wrong };
}

function print(report: Report, wrong: { label: Label; guess: Stance }[]) {
  console.log(`\nRight: ${report.right} of ${report.posts}, ${whole(report.accuracy)} (probably between ${whole(report.low)} and ${whole(report.high)})`);
  console.log(`Always giving the most common answer: ${whole(report.baseline)}`);
  console.log(`F1, the average over the four kinds: ${report.f1.toFixed(2)}`);
  console.log(`Got it completely backwards: ${report.opposite}`);
  console.log(`Quotes that were really in the post: ${report.quotes.real} of ${report.quotes.asked}`);
  console.log(`Turned around with the claim: ${report.mirror.turned} of ${report.mirror.posts}. Said the same for both claims: ${report.mirror.same}`);
  console.log("\nRows are your answers, columns are the AI's:");
  console.table(Object.fromEntries(STANCES.map((truth, i) => [NAMES[truth], Object.fromEntries(STANCES.map((guess, j) => [NAMES[guess], report.table[i][j]]))])));
  console.log("Where you disagree (read these, sometimes it's you):\n");
  for (const { label, guess } of wrong.slice(0, 15)) console.log(`You: ${NAMES[label.label]}. AI: ${NAMES[guess]}. ${findDebate(label.slug)!.claim}\n  ${label.text.replace(/\s+/g, " ").slice(0, 160)}\n  ${label.url}\n`);
}

async function main() {
  const final = process.argv.includes("--final");
  const reports = JSON.parse(readFileSync(REPORT, "utf8")) as Reports;
  const all = existsSync(LABELS) ? readLabels(readFileSync(LABELS, "utf8")) : [];
  const count = all.filter((l) => l.aside === final).length;
  if (all.length < GOAL * 0.8) throw new Error(`You sorted ${all.length} of ${GOAL} posts. Do the rest with "npm run label" first.`);
  if (final && reports.final) throw new Error("The final score is already there. A second try would only show how well we remember the exam. For a new one you need new posts.");
  if (final && reports.practice?.prompt !== PROMPT_ID) throw new Error("The instructions changed since your last practice run. Run \"npm run eval\" again first, so both scores are about the same version.");

  console.log(final ? `\nThe final score, on the ${count} posts kept aside.\n` : `\nPractice, on ${count} posts. ${all.length - count} more are kept aside for the end.\n`);
  const { report, wrong } = await measure(all, final);
  // Before any number is printed. Otherwise a busy AI would cost us the only try.
  if (final && report.lost) throw new Error(`The AI didn't sort ${report.lost} of the posts, probably because it is busy. This doesn't count as your one try. Run it again later.`);

  reports[final ? "final" : "practice"] = report;
  writeFileSync(REPORT, `${JSON.stringify(reports, null, 2)}\n`);
  print(report, wrong);
  console.log(final ? "Saved. This is the number for your resume. From now on, leave the prompts alone.\n" : "Saved. The posts above may help you fix the prompts. The ones kept aside stay a secret.\n");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
