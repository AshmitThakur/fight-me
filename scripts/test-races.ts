/**
 * Many visitors at once, on a real Postgres: npm run test:races
 * DATABASE_URL has to be an empty test database, because this deletes our tables in it. Never use the real one.
 */
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL ?? "";
if (!/\/[^/]*test[^/]*$/.test(url)) {
  console.error("Set DATABASE_URL to a database with \"test\" in its name. This script deletes our tables in it.");
  process.exit(1);
}
const db = new pg.Pool({ connectionString: url, max: 30 });
let failed = 0;
const check = (what: string, good: boolean, more = "") => {
  if (!good) failed++;
  console.log(`${good ? "OK  " : "FAIL"}  ${what}${good ? "" : `  ${more}`}`);
};

async function one<T>(sql: string, values: unknown[] = []): Promise<T> {
  return Object.values((await db.query({ text: sql, values, rowMode: "array" })).rows[0])[0] as T;
}
/** Runs them all at the same moment. Gives back the results and the different errors. */
async function atOnce<T>(count: number, task: (i: number) => Promise<T>) {
  const all = await Promise.allSettled(Array.from({ length: count }, (_, i) => task(i)));
  return {
    results: all.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])),
    errors: [...new Set(all.flatMap((r) => (r.status === "rejected" ? [String(r.reason)] : [])))].join(" | "),
  };
}
const begin = (slug: string) => one<string | null>("select begin_map($1, $2, 'words', false)", [slug, `Claim ${slug}`]);
const post = (n: number) => ({ id: `hn:${n}`, source: "hn", url: `https://example.com/${n}`, text: `Post ${n}`, postedAt: "2026-01-01T00:00:00Z", stance: n % 2 ? "for" : "against", quote: "q", trick: null, argument: n % 2 ? 0 : 1 });
const mapOf = (slug: string, posts: ReturnType<typeof post>[]) =>
  JSON.stringify({ slug, claim: slug, search: "words", heavy: false, notes: [], middle: [], args: [{ side: "for", title: "F", summary: "s" }, { side: "against", title: "A", summary: "s" }], posts });

async function main() {
  await db.query(`do $$ begin create role anon; create role authenticated; create role service_role bypassrls; exception when duplicate_object then null; end $$; create schema if not exists extensions;`);
  for (const file of ["reset.sql", "migrations/001_init.sql", "migrations/002_functions.sql"]) await db.query(readFileSync(`supabase/${file}`, "utf8"));

  let problem = "";
  for (let round = 0; round < 20 && !problem; round++) {
    const { results, errors } = await atOnce(30, () => begin(`same-${round}`));
    if (errors || results.filter(Boolean).length !== 1) problem = errors || `${results.filter(Boolean).length} maps were started`;
  }
  check("30 people want the same map, and one map is started", !problem, problem);

  const visits = await atOnce(500, () => one<number>("select count_visit('somebody')"));
  check("500 visits at once are counted as exactly 500", !visits.errors && Math.max(...visits.results) === 500 && new Set(visits.results).size === 500, visits.errors);

  problem = "";
  for (let round = 0; round < 30 && !problem; round++) {
    const slugs = Array.from({ length: 12 }, (_, i) => `topic-${i}`);
    const ids = await Promise.all(slugs.map(begin));
    // Every map has 40 of the same 60 posts, each in a different order. That is what makes a deadlock likely.
    const posts = (i: number) => Array.from({ length: 40 }, (_, k) => post((k * (i % 2 ? 1 : 59) + i * round) % 60));
    const { results, errors } = await atOnce(12, (i) => one<boolean>("select finish_map($1, $2, '[]')", [ids[i], mapOf(slugs[i], posts(i))]));
    if (errors || !results.every(Boolean)) problem = `round ${round}: ${errors || "a map was refused"}`;
  }
  check("12 maps that share posts are saved at the same moment", !problem, problem);
  check("every topic has one map, with all its posts", (await one<number>("select count(*)::int from (select map_id from map_posts group by map_id having count(*) = 40) x")) === 12);

  console.log(failed ? `\n${failed} failed\n` : "\nAll good.\n");
  await db.end();
  process.exitCode = failed ? 1 : 0;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
