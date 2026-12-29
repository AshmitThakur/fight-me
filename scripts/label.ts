/**
 * Sort real posts by hand, one key each: npm run label
 * You can stop any time and go on later. You never see what the AI thinks, or it would influence you.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { findDebate } from "../src/lib/debates";
import { GOAL, isAside, PER_DEBATE, readLabels, TESTS, type Label } from "../src/lib/eval";
import { choose } from "../src/lib/map/choose";
import { fetchPosts } from "../src/lib/pipeline/fetch-posts";
import { shuffle } from "../src/lib/shuffle";

const FILE = "eval/labels.jsonl";
const KEYS: Record<string, Label["label"]> = { y: "for", n: "against", m: "mixed", x: "none" };
const NAMES = { for: "YEAH", against: "NAH", mixed: "MEH", none: "no side" };

/** One key at a time, without Enter. */
async function* keys(): AsyncGenerator<string> {
  process.stdin.setRawMode?.(true);
  for await (const chunk of process.stdin) for (const key of String(chunk)) yield key.toLowerCase();
}

async function main() {
  mkdirSync("eval", { recursive: true });
  let labels = existsSync(FILE) ? readLabels(readFileSync(FILE, "utf8")) : [];
  const input = keys();
  console.log(`\n${labels.length} of ${GOAL} posts sorted.`);
  console.log(`\ny = yeah, agrees with the claim   n = nah, disagrees   m = meh, sees both sides\nx = takes no side (questions, news, off topic)   u = undo   s = skip   q = stop\nJudge only what the post says about the claim.`);

  for (const { slug } of TESTS) {
    const mine = () => labels.filter((l) => l.slug === slug).length;
    if (mine() >= PER_DEBATE) continue;
    const debate = findDebate(slug)!;
    const { posts } = await fetchPosts(debate.topic);
    const done = new Set(labels.map((l) => l.url));
    const queue = shuffle(choose(posts, 120), 1).filter((p) => !done.has(p.url));
    const undo: number[] = [];

    for (let i = 0; i < queue.length && mine() < PER_DEBATE; i++) {
      const { url, source, text } = queue[i];
      console.log(`\n${"-".repeat(60)}\n${debate.claim.toUpperCase()}   (${mine() + 1} of ${PER_DEBATE})\n\n${text}\n`);
      let answer = "";
      while (!(answer in KEYS) && !["u", "s", "q", "\u0003"].includes(answer)) {
        const next = await input.next();
        answer = next.done ? "q" : next.value;
      }
      if (answer === "q" || answer === "\u0003") return finish(labels.length);
      if (answer === "s") continue;
      if (answer === "u") {
        const back = undo.pop();
        if (back === undefined) console.log("Nothing to undo here.");
        else {
          labels = labels.filter((l) => l.url !== queue[back].url);
          writeFileSync(FILE, labels.map((l) => `${JSON.stringify(l)}\n`).join(""));
        }
        i = (back ?? i) - 1;
        continue;
      }
      const label: Label = { slug, url, source, text, label: KEYS[answer], aside: isAside(mine()) };
      labels.push(label);
      appendFileSync(FILE, `${JSON.stringify(label)}\n`); // saved right away, so a crash costs nothing
      undo.push(i);
      console.log(NAMES[label.label]);
    }
    if (mine() < PER_DEBATE) console.log(`\nNo more posts about "${debate.claim}". You have ${mine()}, and that's fine.`);
  }
  finish(labels.length);
}

function finish(count: number) {
  console.log(`\n${count} posts sorted. ${count >= GOAL ? "Now run: npm run eval. About a third are kept aside for the final score, and it won't show you those." : "Do all of them before you test the AI. You can stop and go on whenever you like."}\n`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
