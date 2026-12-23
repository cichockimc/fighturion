import { defineConfig, devices } from '@playwright/test';

// Set BASE_URL to run the same tests against the live site.
const liveUrl = process.env.BASE_URL;
const executablePath = process.env.CHROMIUM_PATH;

export default defineConfig({
  testDir: 'e2e',
  timeout: liveUrl ? 150_000 : 30_000,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    ...devices['Pixel 7'],
    baseURL: liveUrl ?? 'http://localhost:4173/fighturion/',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: 'phone', testMatch: 'page.spec.ts' },
    {
      name: 'small phone',
      testMatch: 'page.spec.ts',
      use: { viewport: { width: 360, height: 640 } },
    },
    // Needs a local build, so it is left out when testing the live site.
    ...(liveUrl ? [] : [{ name: 'live mode', testMatch: 'live-mode.spec.ts' }]),
  ],
  webServer: liveUrl
    ? undefined
    : { command: 'npm run preview', url: 'http://localhost:4173/fighturion/' },
});
