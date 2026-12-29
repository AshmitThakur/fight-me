import { expect, it } from "vitest";
import { hasAi } from "./has-ai";
import { modelsFor } from "./ask";

it.each([{}, { GEMINI_API_KEY: "" }, { GEMINI_API_KEY: "k" }, { GROQ_API_KEY: "k" }])("agrees with the code that picks the models: %j", (env) => {
  expect(hasAi(env)).toBe(modelsFor(env, false).length > 0);
});

it("needs the database as well on Vercel, or nobody would count the maps", () => {
  const keys = { GEMINI_API_KEY: "k", VERCEL: "1" };
  expect(hasAi(keys)).toBe(false);
  expect(hasAi({ ...keys, SUPABASE_URL: "https://x.supabase.co" })).toBe(false);
  expect(hasAi({ ...keys, SUPABASE_URL: "https://x.supabase.co", SUPABASE_SECRET_KEY: "s" })).toBe(true);
});
