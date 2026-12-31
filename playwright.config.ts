import { defineConfig } from "@playwright/test";

export default defineConfig({
  forbidOnly: Boolean(process.env.CI),
  testDir: "./test/browser",
  workers: 1,
  reporter: "list",
  projects: [
    { name: "chrome", use: { browserName: "chromium", channel: "chrome" } },
    {
      name: "webkit-iphone",
      testIgnore: "**/extension.spec.ts",
      use: {
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 3,
      },
    },
  ],
  use: {
    headless: true,
    viewport: { width: 1440, height: 1000 },
    screenshot: "only-on-failure",
  },
});
