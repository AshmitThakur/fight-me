import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The same "@/" shortcut that Next.js uses.
export default defineConfig({
  test: { include: ["src/**/*.test.ts", "supabase/*.test.ts"] }, // the browser tests in e2e/ have their own command
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
