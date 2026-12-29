import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/** Tests in a real browser, against a real server, with a pretend internet: npm run e2e */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: 0, // a test that only works the second time has found something
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${PORT}`, launchOptions: { executablePath: process.env.CHROME_PATH || undefined }, trace: "retain-on-failure" },
  projects: [
    { name: "laptop", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    { name: "phone", use: { ...devices["Pixel 7"], colorScheme: "dark" } },
  ],
  webServer: {
    // Without the old build: it can hold answers from the real internet, and the tests expect the pretend one.
    command: `node -e "fs.rmSync('.next', { recursive: true, force: true })" && npm run build && npm start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/about`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: { NODE_OPTIONS: "--require ./e2e/fake-internet.cjs", GEMINI_API_KEY: "fake", GROQ_API_KEY: "", SUPABASE_URL: "", SUPABASE_SECRET_KEY: "" },
  },
});
