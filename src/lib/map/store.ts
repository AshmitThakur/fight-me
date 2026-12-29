import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Call } from "../ai/ask";
import { quotaDay } from "../quota";
import type { Frame } from "./frame";
import type { MapData } from "./types";

/** Where maps are kept. Two versions with the same functions: the database, and this computer's memory. */
export type Store = {
  /** Do all servers see the same maps and the same counts? */
  shared: boolean;
  /** With `fresh`, only a map that is less than a week old. */
  load(slug: string, fresh?: boolean): Promise<MapData | null>;
  /** Claims the job. Null means somebody else is making this map right now. */
  begin(frame: Frame): Promise<string | null>;
  finish(id: string, data: MapData, calls: Call[]): Promise<boolean>;
  /** The map didn't work out, or the visitor left before it was done. */
  fail(id: string, left?: boolean): Promise<void>;
  /** Did it fail in the last minutes? Leaving doesn't count. */
  justFailed(slug: string): Promise<boolean>;
  /** Another map about nearly the same thing. Also saves the numbers of this one, for the next search. */
  similar(slug: string, embedding: number[]): Promise<{ slug: string; claim: string } | null>;
  /** One more request today. Gives back how many that makes. */
  count(visitor: string): Promise<number>;
};

const MINUTE = 60_000;
const WEEK = 7 * 86_400_000;

/** For trying the site without a database. Everything is gone when the server stops. */
export function memoryStore(now = () => Date.now()): Store {
  const maps = new Map<string, MapData>();
  const running = new Map<string, string>(); // id -> slug
  const visits = new Map<string, number>();
  const failed = new Map<string, number>(); // slug -> when
  let lastId = 0;
  return {
    shared: false,
    async load(slug, fresh) {
      const map = maps.get(slug);
      return map && (!fresh || now() - Date.parse(map.madeAt) < WEEK) ? map : null;
    },
    async begin({ slug }) {
      if ([...running.values()].includes(slug)) return null;
      const id = String(++lastId);
      running.set(id, slug);
      return id;
    },
    async finish(id, data) {
      if (!running.delete(id)) return false;
      maps.set(data.slug, data);
      return true;
    },
    async fail(id, left = false) {
      if (!left && running.has(id)) failed.set(running.get(id)!, now());
      running.delete(id);
    },
    async justFailed(slug) {
      return now() - (failed.get(slug) ?? -Infinity) < 5 * MINUTE;
    },
    async similar() {
      return null;
    },
    async count(visitor) {
      const key = `${quotaDay(now())} ${visitor}`;
      visits.set(key, (visits.get(key) ?? 0) + 1);
      return visits.get(key)!;
    },
  };
}

const MapSchema: z.ZodType<MapData> = z.object({
  slug: z.string(),
  claim: z.string(),
  search: z.string(),
  heavy: z.boolean(),
  notes: z.array(z.string()),
  madeAt: z.string(),
  middle: z.array(z.object({ title: z.string(), text: z.string(), posts: z.array(z.string()) })),
  args: z.array(z.object({ side: z.enum(["for", "against"]), title: z.string(), summary: z.string() })),
  posts: z.array(
    z.object({
      id: z.string(),
      source: z.enum(["hn", "bluesky", "lemmy"]),
      url: z.string().startsWith("https://"),
      text: z.string(),
      postedAt: z.string(),
      stance: z.enum(["for", "against", "mixed", "none"]),
      quote: z.string().nullable(),
      trick: z.object({ kind: z.enum(["receipt", "bus", "goalposts", "straw", "slope", "professor"]), why: z.string() }).nullable(),
      argument: z.number().int().nullable(),
    }),
  ),
});

/** The same number as schema_version() in 002_functions.sql. */
export const SCHEMA_VERSION = 2;

/** The database didn't answer, or it refused. */
export class DatabaseError extends Error {}

type Rpc = (name: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;

export function databaseStore(rpc: Rpc): Store {
  async function call<T>(name: string, args: Record<string, unknown>, schema: z.ZodType<T>): Promise<T> {
    const { data, error } = await rpc(name, args);
    if (error) throw new DatabaseError(`database, ${name}: ${error.message}`);
    return schema.parse(data);
  }
  return {
    shared: true,
    load: (slug, fresh = false) => call("load_map", { p_slug: slug, p_fresh: fresh }, MapSchema.nullable()),
    begin: ({ slug, claim, search, heavy }) => call("begin_map", { p_slug: slug, p_claim: claim, p_search: search, p_heavy: heavy }, z.string().nullable()),
    finish: (id, data, calls) => call("finish_map", { p_map: id, p_data: data, p_calls: calls }, z.boolean()),
    fail: async (id, left = false) => void (await call("fail_map", { p_map: id, p_left: left }, z.unknown())),
    justFailed: (slug) => call("just_failed", { p_slug: slug }, z.boolean()),
    similar: async (slug, embedding) => (await call("similar_map", { p_embedding: JSON.stringify(embedding), p_slug: slug, p_min: 0.9 }, z.array(z.object({ slug: z.string(), claim: z.string() }))))[0] ?? null,
    count: (visitor) => call("count_visit", { p_visitor: visitor }, z.number()),
  };
}

// The development server reloads files all the time. On `globalThis`, the memory survives that.
const kept = globalThis as typeof globalThis & { mapStore?: Store; backupStore?: Store; workedAt?: number };

export function getStore(): Store {
  if (kept.mapStore) return kept.mapStore;
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!url || !key) return (kept.mapStore = memoryStore());
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return (kept.mapStore = databaseStore((name, args) => db.rpc(name, args)));
}

const PATIENCE_MS = 4_000;

/** The database if it answers, or else the memory. Free databases get paused when nobody uses them, and the rest of the site shouldn't notice. On the real site makeMap makes no new maps then. */
export async function getWorkingStore(store = getStore(), patience = PATIENCE_MS): Promise<Store> {
  if (kept.workedAt && Date.now() - kept.workedAt < MINUTE) return store;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([store.load("are-you-there"), new Promise((_, fail) => (timer = setTimeout(() => fail(new Error("no answer")), patience)))]);
    kept.workedAt = Date.now();
    return store;
  } catch (err) {
    console.error("The database isn't working, so maps are only kept in memory.", err instanceof Error ? err.message : err);
    return (kept.backupStore ??= memoryStore());
  } finally {
    clearTimeout(timer);
  }
}
