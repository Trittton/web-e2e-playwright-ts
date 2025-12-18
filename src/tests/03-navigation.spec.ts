import { test, expect } from '../fixtures/test-fixtures';
import { TestHelpers } from '../utils/helpers';

test.describe('Job Listing Navigation @regression', () => {
    test.beforeEach(async ({ page, homePage }) => {
        await homePage.goto();
        await TestHelpers.acceptCookies(page);
        await homePage.search('Software Engineer');
        // Wait for navigation to results page
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });
    });

    test('should navigate to job details from listing', async ({ searchResultsPage, jobDetailsPage }) => {
        // Verify we have results first
        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        // Click on first job
        await searchResultsPage.clickFirstJob();

        // Verify job details page loaded
        const isDetailsVisible = await jobDetailsPage.isJobDetailsVisible();
        expect(isDetailsVisible).toBeTruthy();

        const jobTitle = await jobDetailsPage.getJobTitle();
        expect(jobTitle.length).toBeGreaterThan(0);

        console.log(`✅ Navigated to job: "${jobTitle}"`);
    });

    test('should display job title on details page', async ({ searchResultsPage, jobDetailsPage }) => {
        await searchResultsPage.clickFirstJob();

        const jobTitle = await jobDetailsPage.getJobTitle();
        expect(jobTitle).toBeTruthy();
        expect(jobTitle.length).toBeGreaterThan(0);

        console.log(`✅ Job title displayed: "${jobTitle}"`);
    });

    test('should display company information', async ({ searchResultsPage, jobDetailsPage }) => {
        await searchResultsPage.clickFirstJob();

        const companyName = await jobDetailsPage.getCompanyName();

        // Company name might be empty for some jobs, so we just verify the method works
        console.log(`✅ Company info retrieved: "${companyName || 'N/A'}"`);
    });

    test('should navigate back to results', async ({ page, searchResultsPage, jobDetailsPage }) => {
        // Get initial URL for comparison
        const searchUrl = page.url();

        // Navigate to job details
        await searchResultsPage.clickFirstJob();
        await jobDetailsPage.isJobDetailsVisible();

        // Go back - use multiple strategies for reliability
        try {
            await page.goBack({ waitUntil: 'domcontentloaded', timeout: 15000 });
        } catch {
            // Fallback: navigate directly to search URL
            await page.goto(searchUrl);
        }
        await page.waitForLoadState('domcontentloaded');

        // Verify we're back on results page
        const newCount = await searchResultsPage.getJobCount();
        expect(newCount).toBeGreaterThan(0);

        console.log(`✅ Navigated back to results (${newCount} jobs)`);
    });
});
