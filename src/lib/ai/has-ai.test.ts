import { expect, it } from "vitest";
import { hasAi } from "./has-ai";
import { modelsFor } from "./ask";

it.each([{}, { GEMINI_API_KEY: "" }, { GEMINI_API_KEY: "k" }, { GROQ_API_KEY: "k" }])("agrees with the code that picks the models: %j", (env) => {
  expect(hasAi(env)).toBe(modelsFor(env, false).length > 0);
});
