import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './src/tests',
  globalSetup: './src/global-setup.ts',

  timeout: 30_000,
  expect: { timeout: 7_000 },

  fullyParallel: true,
  forbidOnly: isCI,

  // A retry in CI is there to record a trace, not to turn the run green:
  // a test that passes only on the second attempt still fails the build.
  retries: isCI ? 1 : 0,
  failOnFlakyTests: isCI,
  workers: isCI ? 2 : 4,

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'api', testMatch: /.*\.api\.spec\.ts/ },
    { name: 'chromium', testIgnore: /.*\.api\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testIgnore: /.*\.api\.spec\.ts/, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: /.*\.api\.spec\.ts/, use: { ...devices['Desktop Safari'] } },
  ],
});
