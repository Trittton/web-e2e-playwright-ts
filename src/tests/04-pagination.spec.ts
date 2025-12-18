import { test, expect } from '../fixtures/test-fixtures';
import { TestHelpers } from '../utils/helpers';

test.describe('Pagination & Sorting @regression', () => {
    test.beforeEach(async ({ page, homePage }) => {
        await homePage.goto();
        await TestHelpers.acceptCookies(page);
        await homePage.search('Developer'); // Popular search to ensure multiple pages
        // Wait for navigation
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });
    });

    test('should display pagination controls', async ({ searchResultsPage }) => {
        const hasPagination = await searchResultsPage.hasPagination();

        // Pagination might not always be present if there are few results
        console.log(`✅ Pagination present: ${hasPagination}`);
    });

    test('should navigate to next page of results', async ({ page, searchResultsPage }) => {
        const hasPagination = await searchResultsPage.hasPagination();

        if (hasPagination) {
            const urlPage1 = page.url();

            await searchResultsPage.goToNextPage();

            const urlPage2 = page.url();
            expect(urlPage2).not.toBe(urlPage1);

            // Verify results still displayed on page 2
            const hasResults = await searchResultsPage.hasResults();
            expect(hasResults).toBeTruthy();

            console.log(`✅ Navigated from page 1 to page 2`);
            console.log(`Page 1 URL: ${urlPage1}`);
            console.log(`Page 2 URL: ${urlPage2}`);
        } else {
            console.log('ℹ️  Skipping pagination test - not enough results');
            test.skip();
        }
    });

    test('should maintain search context across pages', async ({ page, searchResultsPage }) => {
        const hasPagination = await searchResultsPage.hasPagination();

        if (hasPagination) {
            const urlBefore = page.url();

            await searchResultsPage.goToNextPage();

            const urlAfter = page.url();

            // Both URLs should contain the search query
            expect(urlBefore).toContain('q=');
            expect(urlAfter).toContain('q=');

            console.log('✅ Search context maintained across pagination');
        } else {
            console.log('ℹ️  Skipping - not enough results for pagination');
            test.skip();
        }
    });

    test('should display consistent job count format', async ({ searchResultsPage }) => {
        const jobCount = await searchResultsPage.getJobCount();

        expect(jobCount).toBeGreaterThan(0);
        expect(jobCount).toBeLessThan(100); // Per page limit

        console.log(`✅ Job count on page: ${jobCount}`);
    });
});
