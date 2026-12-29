import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { beforeAll, describe, expect, it } from "vitest";
import { databaseStore, SCHEMA_VERSION, type Store } from "../src/lib/map/store";
import type { MapData, SortedPost } from "../src/lib/map/types";

/** Our real SQL files in a real Postgres that runs inside the test, used through the same code as on the site. */
let db: PGlite;
let store: Store;

const ROLES = `create schema extensions; create role anon; create role authenticated; create role service_role bypassrls;
  grant usage on schema public, extensions to anon, authenticated, service_role;`;

beforeAll(async () => {
  db = new PGlite({ extensions: { vector } });
  await db.exec(ROLES);
  for (const file of ["001_init.sql", "002_functions.sql"]) await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  await db.exec("set role service_role");
  // What Supabase does with a request: every argument by its name.
  store = databaseStore(async (name, args) => {
    const names = Object.keys(args);
    const values = Object.values(args).map((v) => (v && typeof v === "object" ? JSON.stringify(v) : v));
    try {
      const call = `${name}(${names.map((n, i) => `${n} => $${i + 1}`).join(", ")})`;
      const sql = name === "similar_map" ? `select coalesce(json_agg(x), '[]') as v from ${call} x` : `select to_json(${call}) as v`;
      return { data: (await db.query<{ v: unknown }>(sql, values)).rows[0].v, error: null };
    } catch (err) {
      return { data: null, error: { message: String(err) } };
    }
  });
}, 60_000);

const post = (n: number, extra: Partial<SortedPost>): SortedPost => ({ id: `hn:${n}`, source: "hn", url: `https://news.ycombinator.com/item?id=${n}`, text: `Post ${n} says “héllo” 😀`, postedAt: `2025-01-0${n}T00:00:00+00:00`, stance: "for", quote: null, trick: null, argument: null, ...extra });
const data = (slug: string, extra: Partial<MapData> = {}): MapData => ({
  slug, claim: `Claim ${slug}`, search: "some words", heavy: true, madeAt: "",
  notes: ["Lemmy wasn't answering, so it is missing."],
  args: [{ side: "for", title: "F1", summary: "s1" }, { side: "for", title: "F2", summary: "s2" }, { side: "against", title: "A1", summary: "s3" }],
  middle: [{ title: "Both", text: "agree", posts: ["hn:1", "hn:3"] }],
  posts: [post(3, { stance: "against", argument: 2, quote: "q3" }), post(1, { argument: 0, quote: "q1", trick: { kind: "bus", why: "w" } }), post(2, { argument: 1 }), post(4, { stance: "none" })],
  ...extra,
});
const CALLS = [{ step: "sort", model: "m", attempts: 2, ms: 5, errors: ["m: error 429"] }];
const frame = (slug: string) => ({ slug, claim: `Claim ${slug}`, search: "some words", heavy: true });
const save = async (slug: string, extra?: Partial<MapData>) => store.finish((await store.begin(frame(slug)))!, data(slug, extra), CALLS);
const count = async (sql: string) => (await db.query<{ n: number }>(`select count(*)::int as n from ${sql}`)).rows[0].n;

describe("the database", () => {
  it("can be emptied and set up again", async () => {
    await save("before");
    await db.exec("reset role");
    for (const file of ["reset.sql", "migrations/001_init.sql", "migrations/002_functions.sql"]) await db.exec(readFileSync(`supabase/${file}`, "utf8"));
    await db.exec("set role service_role");
    expect(await store.load("before")).toBeNull();
    expect((await db.query<{ v: number }>("select schema_version() as v")).rows[0].v).toBe(SCHEMA_VERSION);
  });
  it("gives a map back exactly as it was saved", async () => {
    expect(await save("a")).toBe(true);
    const { madeAt, ...back } = (await store.load("a", true))!;
    expect({ ...back, madeAt: "" }).toEqual(data("a"));
    expect(Math.abs(Date.parse(madeAt) - Date.now())).toBeLessThan(60_000);
    expect(await count("runs where step = 'sort' and attempts = 2")).toBe(1);
  });
  it("lets one visitor make a map while the others wait", async () => {
    const id = await store.begin(frame("b"));
    expect(id).toBeTruthy();
    expect(await store.begin(frame("b"))).toBeNull();
    expect(await store.load("b")).toBeNull(); // not visible before it is done
    await store.fail(id!, true);
    expect(await store.justFailed("b")).toBe(false); // somebody only left
    const next = await store.begin(frame("b"));
    await store.fail(next!);
    expect(await store.justFailed("b")).toBe(true);
    expect(await store.begin(frame("b"))).toBeTruthy(); // anybody new may still try
  });
  it("replaces an old map and forgets posts that nobody uses", async () => {
    await save("c", { posts: [post(7, { argument: 0, quote: "q" }), post(8, {})] });
    await save("c", { posts: [post(7, { argument: 0, quote: "q" })] });
    expect(await count("maps m join topics t on t.id = m.topic_id where t.slug = 'c'")).toBe(1);
    expect(await count("posts where id = 'hn:8'")).toBe(0);
  });
  it("knows an old map from a fresh one", async () => {
    await save("d");
    await db.query("update maps set expires_at = now() - interval '1 minute' where topic_id = (select id from topics where slug = 'd')");
    expect(await store.load("d", true)).toBeNull();
    expect((await store.load("d"))?.claim).toBe("Claim d");
  });
  it("gives up on a server that crashed", async () => {
    const lost = await store.begin(frame("e"));
    await db.query("update maps set claimed_at = now() - interval '4 minutes' where id = $1", [lost]);
    expect(await store.begin(frame("e"))).toBeTruthy();
    expect(await store.finish(lost!, data("e"), [])).toBe(false); // too late, somebody else is on it
  });
  it("saves nothing at all when one part is wrong", async () => {
    const id = (await store.begin(frame("f")))!;
    await expect(store.finish(id, data("f", { args: [{ side: "sideways" as "for", title: "x", summary: "x" }] }), [])).rejects.toThrow("finish_map");
    expect(await count(`maps where id = '${id}' and status = 'running'`)).toBe(1);
  });
  it("finds a similar map, but not itself and not a different topic", async () => {
    const towards = (angle: number) => Array.from({ length: 768 }, (_, i) => (i === 0 ? Math.cos(angle) : i === 1 ? Math.sin(angle) : 0));
    await save("one");
    await save("two");
    expect(await store.similar("one", towards(0))).toBeNull();
    expect(await store.similar("two", towards(0.1))).toEqual({ slug: "one", claim: "Claim one" });
    expect(await store.similar("one", towards(0))).toEqual({ slug: "two", claim: "Claim two" });
    await store.begin(frame("far"));
    expect(await store.similar("far", towards(1.5))).toBeNull();
  });
  it("counts visits for each visitor", async () => {
    expect([await store.count("me"), await store.count("me"), await store.count("you")]).toEqual([1, 2, 1]);
  });
  it("lets visitors call none of it", async () => {
    await db.exec("reset role; set role anon");
    for (const call of ["load_map('a', false)", "begin_map('x', 'x', 'x', false)", "fail_map(gen_random_uuid(), true)", "just_failed('a')", "finish_map(gen_random_uuid(), '{}', '[]')", "similar_map('[1]', 'x', 0)", "count_visit('x')"]) {
      await expect(db.query(`select ${call}`)).rejects.toThrow(/permission denied/);
    }
    await db.exec("reset role; set role service_role");
  });
});
