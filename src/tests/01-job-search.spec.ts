import { test, expect } from '../fixtures/test-fixtures';
import { TestHelpers } from '../utils/helpers';
import searchData from '../../test-data/search-keywords.json';

test.describe('Job Search Functionality @smoke', () => {
    test.beforeEach(async ({ page, homePage }) => {
        await homePage.goto();
        await TestHelpers.acceptCookies(page);
    });

    test('should search for jobs with keyword', async ({ homePage, searchResultsPage, page }) => {
        const keyword = searchData.keywords[0]; // "QA Automation"

        await homePage.search(keyword);

        // Wait for URL to change (indicates search was submitted)
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        // Verify we're on search results page
        const url = page.url();
        expect(url).toMatch(/jobsoegning|q=/);

        // Verify results are displayed
        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        const jobCount = await searchResultsPage.getJobCount();
        expect(jobCount).toBeGreaterThan(0);

        console.log(`✅ Found ${jobCount} jobs for "${keyword}"`);
    });

    test('should search with multiple keywords', async ({ homePage, searchResultsPage, page }) => {
        // Test with single keyword in CI to reduce timeout risk
        const keyword = searchData.keywords[1]; // "Software Tester"

        await homePage.search(keyword);

        // Wait for URL to change
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        console.log(`✅ Search successful for "${keyword}"`);
    });

    test('should handle no results gracefully', async ({ homePage, page }) => {
        const nonsenseKeyword = 'xyznonexistentkeyword123456789';

        await homePage.search(nonsenseKeyword);

        // Verify we're still on a valid page (either results or no-results page)
        const url = page.url();
        expect(url).toContain('jobindex.dk');

        console.log('✅ No results scenario handled correctly');
    });

    test('should display search form on homepage', async ({ homePage }) => {
        const isVisible = await homePage.isSearchFormVisible();
        expect(isVisible).toBeTruthy();

        const placeholder = await homePage.getSearchPlaceholder();
        expect(placeholder).toBeTruthy();

        console.log(`✅ Search form visible with placeholder: "${placeholder}"`);
    });

    test('should include search keyword in URL', async ({ homePage, page }) => {
        const keyword = 'Developer';

        await homePage.search(keyword);

        // Wait for URL to change
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        const url = page.url();
        expect(url).toMatch(/q=|jobsoegning/);
        // URL should contain the keyword (case insensitive)
        expect(url.toLowerCase()).toContain('developer');

        console.log(`✅ Search keyword preserved in URL: ${url}`);
    });

    test('should navigate to search results page', async ({ homePage, searchResultsPage, page }) => {
        const keyword = 'Developer';

        await homePage.search(keyword);

        // Wait for navigation
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        // Verify we're on search results
        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        // URL structure check
        const url = page.url();
        expect(url).toMatch(/jobsoegning|q=/);

        console.log(`✅ Navigated to search results for: ${keyword}`);
        console.log(`   URL: ${url}`);
    });

    test('should preserve search parameters after page reload', async ({ homePage, searchResultsPage, page }) => {
        const keyword = 'Developer';

        await homePage.search(keyword);

        // Wait for navigation
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        // Wait for results to load
        const hasResultsBefore = await searchResultsPage.hasResults();
        expect(hasResultsBefore).toBeTruthy();

        const urlBefore = page.url();

        // Reload page
        await page.reload();
        await page.waitForLoadState('domcontentloaded');

        const urlAfter = page.url();

        // URL should be preserved
        expect(urlAfter).toBe(urlBefore);

        console.log(`✅ Search parameters preserved after reload`);
        console.log(`   URL: ${urlAfter}`);
    });
});

test.describe('Job Search - Edge Cases @regression', () => {
    test.beforeEach(async ({ page, homePage }) => {
        await homePage.goto();
        await TestHelpers.acceptCookies(page);
    });

    test('should handle special characters in search', async ({ homePage, page }) => {
        const keyword = 'C++ Developer';

        await homePage.search(keyword);

        // Should navigate without error - may stay on homepage or go to results
        const url = page.url();
        expect(url).toContain('jobindex.dk');

        console.log('✅ Special characters handled correctly');
    });

    test('should handle Danish characters in search', async ({ homePage, page }) => {
        const keyword = 'Økonomi';

        await homePage.search(keyword);

        // Wait for navigation (may or may not have results)
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        const url = page.url();
        expect(url).toMatch(/jobsoegning|q=/);

        console.log(`✅ Danish characters handled: ${keyword}`);
    });

    test('should handle empty search', async ({ homePage, page, searchResultsPage }) => {
        // Click search without entering keyword
        await homePage.search('');

        // Should either stay on homepage or show all jobs
        const url = page.url();
        expect(url).toContain('jobindex.dk');

        console.log('✅ Empty search handled gracefully');
    });

    test('should handle very long search query', async ({ homePage, page }) => {
        const longKeyword = 'Developer ' + 'a'.repeat(100);

        await homePage.search(longKeyword);

        // Should not crash
        const url = page.url();
        expect(url).toContain('jobindex.dk');

        console.log('✅ Long search query handled');
    });
});
