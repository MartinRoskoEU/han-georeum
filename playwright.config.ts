import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  timeout: 60000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4188/",
    channel: process.env.CI ? "chromium" : "chrome",
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command: "npm run preview -- --port 4188 --strictPort --host 127.0.0.1",
    url: "http://127.0.0.1:4188/",
  },
});
