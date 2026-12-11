import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:3100" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: {
    command: "npm run seed && npm run build && npm run start -- -p 3100",
    url: "http://localhost:3100/login",
    timeout: 180_000,
    env: {
      DB_PATH: "data/e2e",
      SESSION_SECRET: "e2e-secret",
      UNSPLASH_ACCESS_KEY: "unused",
    },
  },
});
