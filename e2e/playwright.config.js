// End-to-end checks that run against a full Martian Bank stack:
// a Shipyard preview environment in CI, or `docker compose up` locally.
//   BASE_URL      environment URL (default http://localhost:8080)
//   BYPASS_TOKEN  Shipyard bypass token for SSO-protected environments
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:8080',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: process.env.CI ? 'retain-on-failure' : 'off',
    // Use an installed Chrome when the bundled browser can't be downloaded.
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
  },
});
