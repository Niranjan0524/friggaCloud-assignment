import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4173",
    channel: process.env.BROWSER_CHANNEL || undefined,
    viewport: { width: 1440, height: 1024 },
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run demo",
    env: { PORT: "4173" },
    url: "http://127.0.0.1:4173/api/items",
    timeout: 360000,
  },
});
