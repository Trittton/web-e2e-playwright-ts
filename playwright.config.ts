import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './src/tests',
    testMatch: /.*\.spec\.ts$/,

    timeout: 30 * 1000,
    expect: {
        timeout: 10 * 1000,
    },

    fullyParallel: true,
    retries: 0,
    workers: 4,

    reporter: [
        ['html', { outputFolder: 'playwright-report', open: 'never' }],
        ['list'],
    ],

    use: {
        baseURL: 'https://www.jobindex.dk',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',

        locale: 'da-DK',
        timezoneId: 'Europe/Copenhagen',

        actionTimeout: 15 * 1000,
        navigationTimeout: 30 * 1000,
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
        {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
        },
        {
            name: 'mobile',
            use: { ...devices['iPhone 13'] },
        },
    ],
});
