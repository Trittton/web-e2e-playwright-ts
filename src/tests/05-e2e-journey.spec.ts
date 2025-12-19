import { test, expect } from '../fixtures/test-fixtures';
import { TestHelpers } from '../utils/helpers';

test.describe('End-to-End Job Search Journey @e2e', () => {
    test('complete job search flow from homepage to job details', async ({
        page,
        homePage,
        searchResultsPage,
        jobDetailsPage
    }) => {
        console.log('🚀 Starting E2E job search journey...');

        // Step 1: Navigate to homepage
        console.log('Step 1: Navigating to homepage...');
        await homePage.goto();
        await TestHelpers.acceptCookies(page);

        // Verify homepage loaded
        const isSearchFormVisible = await homePage.isSearchFormVisible();
        expect(isSearchFormVisible).toBeTruthy();
        console.log('✅ Step 1 complete: Homepage loaded');

        // Step 2: Perform job search
        console.log('Step 2: Performing job search...');
        const searchKeyword = 'QA Automation';
        await homePage.search(searchKeyword);

        // Wait for navigation to results page
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        // Verify search results page loaded
        const url = page.url();
        expect(url).toMatch(/jobsoegning|q=/);
        console.log('✅ Step 2 complete: Search results loaded');

        // Step 3: Verify search results
        console.log('Step 3: Verifying search results...');
        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        const jobCount = await searchResultsPage.getJobCount();
        expect(jobCount).toBeGreaterThan(0);
        console.log(`✅ Step 3 complete: Found ${jobCount} jobs`);

        // Step 4: Get job titles
        console.log('Step 4: Retrieving job titles...');
        const jobTitles = await searchResultsPage.getJobTitles();
        expect(jobTitles.length).toBeGreaterThan(0);
        console.log(`✅ Step 4 complete: Retrieved ${jobTitles.length} job titles`);
        console.log(`Sample titles: ${jobTitles.slice(0, 2).join(', ')}`);

        // Step 5: Navigate to job details
        console.log('Step 5: Navigating to job details...');
        await searchResultsPage.clickFirstJob();

        // Verify job details page loaded
        const isDetailsVisible = await jobDetailsPage.isJobDetailsVisible();
        expect(isDetailsVisible).toBeTruthy();
        console.log('✅ Step 5 complete: Job details page loaded');

        // Step 6: Verify job information
        console.log('Step 6: Verifying job information...');
        const jobTitle = await jobDetailsPage.getJobTitle();
        expect(jobTitle.length).toBeGreaterThan(0);

        const companyName = await jobDetailsPage.getCompanyName();
        console.log(`✅ Step 6 complete: Job title: "${jobTitle}"`);
        console.log(`Company: "${companyName || 'N/A'}"`);

        // Step 7: Navigate back to results
        console.log('Step 7: Navigating back to results...');
        await page.goBack();
        await page.waitForLoadState('networkidle');

        const backToResults = await searchResultsPage.hasResults();
        expect(backToResults).toBeTruthy();
        console.log('✅ Step 7 complete: Back to search results');

        console.log('🎉 E2E journey completed successfully!');
    });

    test('should handle complete search journey with pagination', async ({
        page,
        homePage,
        searchResultsPage
    }) => {
        console.log('🚀 Starting E2E journey with pagination...');

        // Navigate and search
        await homePage.goto();
        await TestHelpers.acceptCookies(page);
        await homePage.search('Developer');

        // Wait for navigation
        await page.waitForURL(/jobsoegning|q=/, { timeout: 10000 });

        // Verify results
        const hasResults = await searchResultsPage.hasResults();
        expect(hasResults).toBeTruthy();

        // Check pagination
        const hasPagination = await searchResultsPage.hasPagination();

        if (hasPagination) {
            const page1Count = await searchResultsPage.getJobCount();
            await searchResultsPage.goToNextPage();

            const page2Count = await searchResultsPage.getJobCount();
            expect(page2Count).toBeGreaterThan(0);

            console.log(`✅ Page 1: ${page1Count} jobs, Page 2: ${page2Count} jobs`);
        } else {
            console.log('ℹ️  No pagination available for this search');
        }

        console.log('🎉 Pagination journey completed!');
    });
});
