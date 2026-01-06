import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { SELECTORS, URLS } from '../utils/constants';

export class HomePage extends BasePage {
    private searchInput: Locator;
    private locationInput: Locator;
    private searchButton: Locator;

    constructor(page: Page) {
        super(page);
        // Use multiple selector strategies for better reliability
        this.searchInput = page.locator(SELECTORS.SEARCH_INPUT);
        this.locationInput = page.locator(SELECTORS.LOCATION_INPUT);
        this.searchButton = page.locator(SELECTORS.SEARCH_BUTTON);
    }

    /**
     * Navigate to homepage
     */
    async goto(): Promise<void> {
        await this.navigate(URLS.HOME);
    }

    /**
     * Perform job search with keyword
     */
    async search(keyword: string): Promise<void> {
        // Wait for search form to be ready
        await this.searchInput.waitFor({ state: 'visible', timeout: 10000 });

        // Fill the search input
        await this.searchInput.fill(keyword);

        // Small delay to ensure input is registered
        await this.page.waitForTimeout(300);

        // Click the search button (more reliable than Enter key)
        const searchButton = this.page.locator('button[type="submit"]:has-text("Søg"), button.btn-primary:has-text("Søg"), form button[type="submit"]').first();

        // Use Promise.all to wait for navigation and click together
        await Promise.all([
            this.page.waitForURL(/jobsoegning|q=/, { timeout: 15000 }).catch(() => {
                // Fallback: try pressing Enter if button click didn't navigate
            }),
            searchButton.click().catch(async () => {
                // Fallback: press Enter if button not found
                await this.searchInput.press('Enter');
            })
        ]);

        // Wait for page to stabilize
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(500);
    }

    /**
     * Perform job search with keyword and location
     */
    async searchWithLocation(keyword: string, location: string): Promise<void> {
        await this.searchInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.searchInput.fill(keyword);
        await this.locationInput.fill(location);
        await this.page.waitForTimeout(300);

        // Click the search button
        const searchButton = this.page.locator('button[type="submit"]:has-text("Søg"), button.btn-primary:has-text("Søg"), form button[type="submit"]').first();

        await Promise.all([
            this.page.waitForURL(/jobsoegning|q=/, { timeout: 15000 }).catch(() => {}),
            searchButton.click().catch(async () => {
                await this.searchInput.press('Enter');
            })
        ]);

        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(500);
    }

    /**
     * Check if search form is visible
     */
    async isSearchFormVisible(): Promise<boolean> {
        return await this.isElementVisible(this.searchInput);
    }

    /**
     * Get search input placeholder text
     */
    async getSearchPlaceholder(): Promise<string | null> {
        return await this.searchInput.getAttribute('placeholder');
    }
}
