/** Looks for dead links in our polls, cards and group chats: npm run check:links */
import { CHATS } from "../src/lib/chats";
import { DEBATES } from "../src/lib/debates";
import { FACTS } from "../src/lib/facts";
import { LORE } from "../src/lib/lore";
import { SITE } from "../src/lib/site";

const AT_ONCE = 6; // polite
const links = new Map<string, string>([
  ...FACTS.map((f): [string, string] => [f.url, `fact "${f.says}"`]),
  ...DEBATES.map((d): [string, string] => [d.poll.url, `debate "${d.claim}"`]),
  ...LORE.map((l): [string, string] => [l.url, `card "${l.claim}"`]),
  ...CHATS.flatMap((c) => c.sources.map((s): [string, string] => [s.url, `chat "${c.group}"`])),
]);

async function visit(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": `${SITE.name.replaceAll(" ", "")}/1.0 (${SITE.contact})` }, signal: AbortSignal.timeout(20_000) });
    await res.body?.cancel();
    return res.ok ? null : `error ${res.status}`;
  } catch (err) {
    return err instanceof Error ? err.message : "failed";
  }
}

async function main() {
  const queue = [...links];
  const dead: string[] = [];
  const unclear: string[] = [];
  console.log(`Visiting ${queue.length} links`);
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const [url, where] = next;
        const problem = await visit(url);
        if (problem) (/error (404|410)/.test(problem) ? dead : unclear).push(`${problem}: ${where}\n  ${url}`);
      }
    }),
  );
  if (unclear.length) console.log(`\nCouldn't tell (many sites refuse scripts, so open these yourself):\n${unclear.join("\n")}`);
  console.log(dead.length ? `\nDead:\n${dead.join("\n")}\n` : "\nNo dead links.\n");
  if (dead.length) process.exitCode = 1;
}

main();
