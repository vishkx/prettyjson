import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3427";
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.browser.ts",
  workers: 1,
  use: { baseURL, channel: process.env.CI ? undefined : "chrome" },
  webServer: {
    command: "bun run start --hostname 127.0.0.1 --port 3427",
    url: baseURL,
  },
});
