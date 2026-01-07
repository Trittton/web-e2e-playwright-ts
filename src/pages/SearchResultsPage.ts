import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { SELECTORS } from '../utils/constants';

export class SearchResultsPage extends BasePage {
    private jobListings: Locator;
    private paginationNext: Locator;
    private resultsCount: Locator;

    constructor(page: Page) {
        super(page);
        this.jobListings = page.locator(SELECTORS.JOB_LISTING);
        this.paginationNext = page.locator(SELECTORS.PAGINATION_NEXT);
        this.resultsCount = page.locator(SELECTORS.RESULTS_COUNT);
    }

    /**
     * Get total number of job listings on current page
     */
    async getJobCount(): Promise<number> {
        try {
            await this.jobListings.first().waitFor({ state: 'visible', timeout: 10000 });
            return await this.jobListings.count();
        } catch {
            return 0;
        }
    }

    /**
     * Click on the first job listing - handles new tab opening
     * Returns the new page if job opens in new tab
     */
    async clickFirstJob(): Promise<void> {
        // Close any popups that might be blocking
        await this.closePopups();

        // Get the job title link
        const firstJobTitleLink = this.jobListings.first().locator('h4 a, a[href*="/vis/"]').first();

        // Check if link opens in new tab
        const target = await firstJobTitleLink.getAttribute('target');

        if (target === '_blank') {
            // Handle new tab - navigate directly instead
            const href = await firstJobTitleLink.getAttribute('href');
            if (href) {
                await this.page.goto(href);
                await this.page.waitForLoadState('domcontentloaded');
            }
        } else {
            await firstJobTitleLink.click();
            await this.page.waitForLoadState('domcontentloaded');
        }
    }

    /**
     * Click on a specific job by index - handles new tab opening
     */
    async clickJobByIndex(index: number): Promise<void> {
        // Close any popups that might be blocking
        await this.closePopups();

        const jobTitleLink = this.jobListings.nth(index).locator('h4 a, a[href*="/vis/"]').first();

        // Check if link opens in new tab
        const target = await jobTitleLink.getAttribute('target');

        if (target === '_blank') {
            // Handle new tab - navigate directly instead
            const href = await jobTitleLink.getAttribute('href');
            if (href) {
                await this.page.goto(href);
                await this.page.waitForLoadState('domcontentloaded');
            }
        } else {
            await jobTitleLink.click();
            await this.page.waitForLoadState('domcontentloaded');
        }
    }

    /**
     * Close any popup modals blocking interaction
     */
    private async closePopups(): Promise<void> {
        try {
            const popup = this.page.locator('#jobmail_popup.show, .modal.show');
            if (await popup.isVisible({ timeout: 1000 }).catch(() => false)) {
                // Press Escape to close modal
                await this.page.keyboard.press('Escape');
                await this.page.waitForTimeout(500);
            }
        } catch {
            // No popup
        }
    }

    /**
     * Navigate to next page of results
     */
    async goToNextPage(): Promise<void> {
        await this.paginationNext.click();
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Check if results are displayed
     */
    async hasResults(): Promise<boolean> {
        const count = await this.getJobCount();
        return count > 0;
    }

    /**
     * Get all job titles on current page
     */
    async getJobTitles(): Promise<string[]> {
        const titles: string[] = [];
        const titleElements = this.page.locator(SELECTORS.JOB_TITLE);
        const count = await titleElements.count();

        for (let i = 0; i < count; i++) {
            const title = await titleElements.nth(i).textContent();
            if (title) {
                titles.push(title.trim());
            }
        }

        return titles;
    }

    /**
     * Check if pagination exists
     */
    async hasPagination(): Promise<boolean> {
        return await this.isElementVisible(this.paginationNext);
    }

    /**
     * Get company names from job listings
     */
    async getCompanyNames(): Promise<string[]> {
        const companies: string[] = [];
        const companyElements = this.page.locator('.jix_robotjob-company a, .PaidJob a[href*="/telefonbog/"]');
        const count = await companyElements.count();

        for (let i = 0; i < Math.min(count, 10); i++) {
            const company = await companyElements.nth(i).textContent();
            if (company) {
                companies.push(company.trim());
            }
        }

        return companies;
    }

    /**
     * Get job locations from listings
     */
    async getJobLocations(): Promise<string[]> {
        const locations: string[] = [];
        const locationElements = this.page.locator('.jix_robotjob .joblist-location, .PaidJob .location');
        const count = await locationElements.count();

        for (let i = 0; i < Math.min(count, 10); i++) {
            const location = await locationElements.nth(i).textContent();
            if (location) {
                locations.push(location.trim());
            }
        }

        return locations;
    }

    /**
     * Check if no results message is displayed
     */
    async hasNoResultsMessage(): Promise<boolean> {
        const noResults = this.page.locator('.jix-search-noresults, .no-results, :text("Ingen stillinger")');
        return await noResults.isVisible({ timeout: 3000 }).catch(() => false);
    }

    /**
     * Get the results count text from header
     */
    async getResultsCountText(): Promise<string> {
        try {
            const countElement = this.page.locator('.jix_searchresultheader, .search-results-header');
            const text = await countElement.textContent();
            return text?.trim() || '';
        } catch {
            return '';
        }
    }

    /**
     * Get first job details preview
     */
    async getFirstJobPreview(): Promise<{ title: string; company: string; location: string }> {
        const firstJob = this.jobListings.first();

        const title = await firstJob.locator('h4 a, .jobTitle').first().textContent() || '';
        const company = await firstJob.locator('.jix_robotjob-company a').first().textContent().catch(() => '');
        const location = await firstJob.locator('.joblist-location').first().textContent().catch(() => '');

        return {
            title: title.trim(),
            company: (company || '').trim(),
            location: (location || '').trim()
        };
    }
}
