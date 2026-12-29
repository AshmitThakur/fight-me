/**
 * Checks everything this project needs, one thing at a time, and says how to fix what is wrong: npm run doctor
 * It never prints a key.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { createAsk, modelsFor } from "../src/lib/ai/ask";
import { embedClaim } from "../src/lib/ai/embed";
import { frame } from "../src/lib/map/frame";
import { PROMPT_ID, sortBatch } from "../src/lib/map/sort";
import type { Reports } from "../src/lib/eval";
import { SCHEMA_VERSION } from "../src/lib/map/store";
import { today } from "../src/lib/day";
import { getOnThisDay } from "../src/lib/on-this-day";
import { fetchPosts } from "../src/lib/pipeline/fetch-posts";
import { isExposed } from "../src/lib/exposed";
import { SITE } from "../src/lib/site";
import { SOURCE_NAMES } from "../src/lib/sources/types";

let broken = 0;
const say = (sign: string, what: string, more?: string) => console.log(`${sign.padEnd(6)}${what}${more ? `\n      ${more}` : ""}`);
const ok = (what: string) => say("OK", what);
const todo = (what: string, how: string) => say("TO DO", what, how);
const fail = (what: string, how: string) => (broken++, say("FAIL", what, how));
const title = (text: string) => console.log(`\n${text}`);
const reason = (err: unknown) => (err instanceof Error ? err.message : String(err));

function checkComputer() {
  title("This computer");
  const major = Number(process.versions.node.split(".")[0]);
  if (major >= 22) ok(`Node ${process.versions.node}`);
  else fail(`Node ${process.versions.node} is too old`, "Install version 22 or newer from https://nodejs.org.");
  if (!existsSync(".env.local")) todo("There is no .env.local yet", "Copy .env.example, name the copy .env.local and put your keys in it.");
  else if (existsSync(".git")) {
    try {
      execFileSync("git", ["check-ignore", "-q", ".env.local"]);
      ok("Git ignores .env.local, so your keys stay here");
    } catch {
      fail("Git would upload .env.local with your keys", "Put a line with .env* into .gitignore before you push anything.");
    }
  }
  for (const name of Object.keys(process.env)) {
    if (isExposed(name)) fail(`${name} would be visible to every visitor`, "Take NEXT_PUBLIC_ off the name.");
  }
  for (const name of ["GEMINI_API_KEY", "GROQ_API_KEY", "SUPABASE_URL", "SUPABASE_SECRET_KEY"]) {
    if (/\s|^your|^</i.test(process.env[name] ?? "")) fail(`${name} has a space in it, or is still the example`, "Copy it again, with nothing before or after it.");
  }
}

async function checkSites() {
  title("The sites with the posts");
  const { reports } = await fetchPosts("remote work");
  for (const r of reports) {
    if (r.problem) fail(`${SOURCE_NAMES[r.source]} ${r.problem}`, r.source === "bluesky" ? "If it keeps saying 403, add BLUESKY_HANDLE and BLUESKY_APP_PASSWORD (an app password, not your real one)." : "Try again in a minute. Maps still work without it.");
    else ok(`${SOURCE_NAMES[r.source]}: ${r.found} posts in ${(r.ms / 1000).toFixed(1)} seconds`);
  }
  try {
    ok(`Wikipedia: ${(await getOnThisDay(today())).length} events for today`);
  } catch (err) {
    fail(`Wikipedia ${reason(err)}`, "Only \"On this day\" needs it.");
  }
}

const HINTS: [RegExp, string][] = [
  [/error 40[013]/, "The key looks wrong. Make a new one and paste it into .env.local."],
  [/error 404/, "This model doesn't exist for your key. Put another name in .env.local, see .env.example."],
  [/error 429/, "You used up the free requests for now. Try again later."],
  [/wrong shape|not JSON/, "It answered, but not in the format we asked for. Tell Claude about this one."],
];
const POSTS = ["Pineapple on pizza is great, and I will not apologise.", "Fruit has no place on a pizza. It makes the whole thing soggy.", "Does anyone know a good pizza place in Jalandhar?"];
const WANTED = "for, against, none";

async function checkAI() {
  title("The AI");
  if (!process.env.GEMINI_API_KEY) todo("No GEMINI_API_KEY", "Maps need it. Get one at https://aistudio.google.com/apikey.");
  if (!process.env.GROQ_API_KEY) todo("No GROQ_API_KEY", "Optional: the backup for when Gemini is busy. https://console.groq.com/keys");
  const models = new Map([...modelsFor(process.env, false), ...modelsFor(process.env, true)].map((m) => [m.name, m]));
  for (const model of models.values()) {
    const ask = createAsk({ models: () => [model] });
    const started = Date.now();
    try {
      const { claim } = await frame("pineapple pizza", ask);
      const sorted = await sortBatch("Pineapple belongs on pizza", POSTS.map((text, i) => ({ id: `${i}`, source: "hn", url: "https://example.com", text, postedAt: "2026-01-01T00:00:00Z" })), ask);
      const got = sorted.map((p) => p.stance).join(", ");
      ok(`${model.name} in ${((Date.now() - started) / 1000).toFixed(1)} seconds. It made the claim "${claim}"${got === WANTED ? " and sorted 3 of 3 posts right" : `, but sorted "${got}" instead of "${WANTED}"`}`);
    } catch (err) {
      fail(reason(err), HINTS.find(([pattern]) => pattern.test(reason(err)))?.[1] ?? "Is this computer online?");
    }
  }
  if (process.env.GEMINI_API_KEY) {
    if (await embedClaim("Pineapple belongs on pizza")) ok("Embeddings");
    else todo("Embeddings don't work", "Everything else still does. Only the hint \"there is a similar map\" is missing.");
  }
}

async function checkDatabase() {
  title("The database");
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!url || !key) return todo("No SUPABASE_URL and SUPABASE_SECRET_KEY", "The site works, but maps are gone when it stops. See docs/SETUP.md, step 2.");
  if (key.startsWith("sb_publishable_")) return fail("SUPABASE_SECRET_KEY is the publishable key", "Use the one that starts with sb_secret_. It is on the same page.");
  if (!/^https?:\/\/[^/]+\/?$/.test(url)) return fail("SUPABASE_URL should be only the address", "Like https://abcdefgh.supabase.co, with nothing after it.");
  const { data, error } = await createClient(url, key, { auth: { persistSession: false } }).rpc("schema_version");
  if (!error && data === SCHEMA_VERSION) return ok("Connected, and it has the right version");
  if (!error || /schema_version/.test(error.message)) return fail(error ? "The tables are missing, or they are from an older version" : `The database has version ${data}, and the code needs ${SCHEMA_VERSION}`, "New project: run 001_init.sql and then 002_functions.sql in the SQL Editor. Older version: run supabase/reset.sql before them. That deletes all saved maps.");
  if (/permission|JWT|api key/i.test(error.message)) return fail("The database refuses the key", "Copy the secret key again, from Project Settings, API Keys.");
  fail(`The database doesn't answer: ${error.message.slice(0, 100)}`, "Open the Supabase dashboard. If the project is paused, press Resume.");
}

function checkLaunch() {
  title("Before you show it to people");
  if (SITE.contact.startsWith("student project")) todo("contact in src/lib/site.ts is still the example", "Put your GitHub link there. Wikipedia asks for it.");
  else ok("contact is set");
  const { practice, final } = JSON.parse(readFileSync("eval/report.json", "utf8")) as Reports;
  if (!practice) return todo("Nobody has measured the AI yet", "npm run label, then npm run eval. It takes about an hour.");
  ok(`Practice score: right on ${Math.round(practice.accuracy * 100)}% of ${practice.posts} posts`);
  if (!final) todo("There is no final score yet", "When you are done with the prompts: npm run eval -- --final. Only once.");
  else if (final.prompt !== PROMPT_ID) todo("The instructions changed after the final score", "So the score is about an older version. Say that, or put the old instructions back.");
  else ok(`Final score: right on ${Math.round(final.accuracy * 100)}% of ${final.posts} posts it had never been tested on`);
}

async function main() {
  checkComputer();
  await checkSites();
  await checkAI();
  await checkDatabase();
  checkLaunch();
  console.log(broken ? `\n${broken} ${broken === 1 ? "thing needs" : "things need"} fixing.\n` : "\nNothing is broken.\n");
  if (broken) process.exitCode = 1;
}

main().catch((err) => {
  console.error(reason(err));
  process.exitCode = 1;
});
