import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT ?? 3210);

/**
 * Kiểm thử trên trình duyệt thật, chạy với bản đã build: npm run build:next && npm run test:e2e
 * Máy chưa có trình duyệt của Playwright thì chạy một lần: npx playwright install chromium
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${port}`, permissions: ["clipboard-read", "clipboard-write"] },
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}/robots.txt`,
    reuseExistingServer: !process.env.CI,
  },
});
