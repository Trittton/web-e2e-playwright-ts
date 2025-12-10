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
}
