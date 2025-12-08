import { Page, Locator } from '@playwright/test';

export class BasePage {
    protected page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Navigate to a specific path
     */
    async navigate(path: string = '/'): Promise<void> {
        await this.page.goto(path);
        await this.page.waitForLoadState('domcontentloaded');
    }

    /**
     * Wait for an element to be visible
     */
    async waitForElement(locator: Locator, timeout: number = 10000): Promise<void> {
        await locator.waitFor({ state: 'visible', timeout });
    }

    /**
     * Get page title
     */
    async getPageTitle(): Promise<string> {
        return await this.page.title();
    }

    /**
     * Get current URL
     */
    async getCurrentUrl(): Promise<string> {
        return this.page.url();
    }

    /**
     * Wait for navigation to complete
     */
    async waitForNavigation(): Promise<void> {
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Check if element is visible
     */
    async isElementVisible(locator: Locator): Promise<boolean> {
        try {
            return await locator.isVisible({ timeout: 5000 });
        } catch {
            return false;
        }
    }
}
