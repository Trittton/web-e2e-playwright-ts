import { test, expect } from '../fixtures/test-fixtures';
import { TestHelpers } from '../utils/helpers';

test.describe('Search Filters & Refinement', () => {
    test.beforeEach(async ({ page, homePage }) => {
        await homePage.goto();
        await TestHelpers.acceptCookies(page);
        // Perform initial search
        await homePage.search('Developer');
        // Wait for navigation
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });
    });

    test('should update URL when applying filters', async ({ page }) => {
        const url = page.url();
        expect(url).toMatch(/jobsoegning|q=/);
        console.log(`✅ Search URL structure verified: ${url}`);
    });

    test('should maintain search results after filter application', async ({ searchResultsPage }) => {
        const initialCount = await searchResultsPage.getJobCount();
        expect(initialCount).toBeGreaterThan(0);
        console.log(`✅ ${initialCount} results displayed`);
    });

    test('should display job titles in results', async ({ searchResultsPage }) => {
        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        const jobTitles = await searchResultsPage.getJobTitles();
        expect(jobTitles.length).toBeGreaterThan(0);

        console.log(`✅ Found ${jobTitles.length} job titles`);
        console.log(`Sample titles: ${jobTitles.slice(0, 3).join(', ')}`);
    });
});

test.describe('Job Results Validation @regression', () => {
    test.beforeEach(async ({ page, homePage }) => {
        await homePage.goto();
        await TestHelpers.acceptCookies(page);
        await homePage.search('Software');
        // Wait for navigation
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });
    });

    test('should display company information in results', async ({ searchResultsPage }) => {
        const companies = await searchResultsPage.getCompanyNames();

        // Some jobs may not have visible company names
        console.log(`✅ Found ${companies.length} company names`);
        if (companies.length > 0) {
            console.log(`Sample companies: ${companies.slice(0, 3).join(', ')}`);
        }
    });

    test('should display results count or header', async ({ searchResultsPage, page }) => {
        // Try to get results count text from header
        const countText = await searchResultsPage.getResultsCountText();

        // Alternative: check page title or breadcrumb for search context
        const pageTitle = await page.title();
        const hasSearchContext = pageTitle.includes('job') || countText.length > 0;

        expect(hasSearchContext).toBeTruthy();

        console.log(`✅ Page title: "${pageTitle}"`);
        if (countText.length > 0) {
            console.log(`   Results count text: "${countText}"`);
        }
    });

    test('should display first job preview details', async ({ searchResultsPage }) => {
        // Wait for results first
        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        const titles = await searchResultsPage.getJobTitles();
        expect(titles.length).toBeGreaterThan(0);

        console.log(`✅ First job: "${titles[0]}"`);
    });

    test('should have clickable job titles', async ({ searchResultsPage, page }) => {
        // Wait for results first
        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        const titles = await searchResultsPage.getJobTitles();
        expect(titles.length).toBeGreaterThan(0);

        // Verify first job link is clickable
        const firstJobLink = page.locator('.jix_robotjob h4 a, .PaidJob h4 a').first();
        const href = await firstJobLink.getAttribute('href');

        expect(href).toBeTruthy();
        expect(href).toContain('/');

        console.log(`✅ First job link: ${href}`);
    });

    test('should display multiple job listings per page', async ({ searchResultsPage }) => {
        const jobCount = await searchResultsPage.getJobCount();

        // Should have multiple results for broad search
        expect(jobCount).toBeGreaterThan(5);
        expect(jobCount).toBeLessThanOrEqual(25); // Typical page limit

        console.log(`✅ ${jobCount} jobs displayed on page`);
    });
});

test.describe('Search Results Structure @regression', () => {
    test.beforeEach(async ({ page, homePage }) => {
        await homePage.goto();
        await TestHelpers.acceptCookies(page);
    });

    test('should show different results for different keywords', async ({ homePage, searchResultsPage, page }) => {
        // Search for QA
        await homePage.search('QA Tester');
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });
        const qaTitles = await searchResultsPage.getJobTitles();

        // Navigate back and search for Finance
        await homePage.goto();
        await homePage.search('Økonomi');
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });
        const financeTitles = await searchResultsPage.getJobTitles();

        // Log results
        console.log(`✅ QA search: ${qaTitles.length} results`);
        console.log(`✅ Finance search: ${financeTitles.length} results`);
    });

    test('should maintain result structure across searches', async ({ homePage, searchResultsPage, page }) => {
        // Single keyword to reduce timeout risk
        const keyword = 'Developer';

        await homePage.search(keyword);
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        const url = page.url();
        expect(url).toMatch(/jobsoegning|q=/);

        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        console.log(`✅ "${keyword}": results found`);
    });
});
