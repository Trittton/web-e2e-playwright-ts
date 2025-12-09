import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { SELECTORS, URLS } from '../utils/constants';

export class HomePage extends BasePage {
    private searchInput: Locator;
    private locationInput: Locator;
    private searchButton: Locator;

    constructor(page: Page) {
        super(page);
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
        await this.searchInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.searchInput.fill(keyword);
        await this.page.waitForTimeout(300);
        await this.searchButton.click();
        await this.page.waitForLoadState('domcontentloaded');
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
