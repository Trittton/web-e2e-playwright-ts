import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

// In CI, only run chromium for faster execution
const isCI = !!process.env.CI;

export default defineConfig({
    testDir: './src/tests',
    testMatch: /.*\.spec\.ts$/,

    timeout: 30 * 1000,
    expect: {
        timeout: 10 * 1000,
    },

    fullyParallel: true,
    forbidOnly: isCI,
    retries: isCI ? 1 : 0,
    workers: isCI ? 2 : 4,

    reporter: [
        ['html', { outputFolder: 'playwright-report', open: 'never' }],
        ['list'],
        ['json', { outputFile: 'test-results/results.json' }],
    ],

    use: {
        baseURL: 'https://www.jobindex.dk',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: isCI ? 'off' : 'retain-on-failure',

        locale: 'da-DK',
        timezoneId: 'Europe/Copenhagen',

        actionTimeout: 15 * 1000,
        navigationTimeout: 30 * 1000,
    },

    // In CI, only run chromium for faster execution (~3-5 min instead of ~20 min)
    projects: isCI
        ? [
            {
                name: 'chromium',
                use: { ...devices['Desktop Chrome'] },
            },
        ]
        : [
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
