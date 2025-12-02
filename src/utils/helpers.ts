import { Page } from '@playwright/test';

export class TestHelpers {
    /**
     * Accept cookie consent banner if it appears
     */
    static async acceptCookies(page: Page): Promise<void> {
        try {
            const cookieButton = page.getByRole('button', { name: 'Accepter alle' });
            if (await cookieButton.isVisible({ timeout: 5000 })) {
                await cookieButton.click();
                await page.waitForTimeout(1000);
                console.log('✅ Cookies accepted');
            } else {
                console.log('ℹ️  No cookie banner found');
            }
        } catch {
            // Cookie banner not present or already accepted
            console.log('ℹ️  No cookie banner found');
        }
    }

    /**
     * Close any popup modals that might block interactions
     */
    static async closePopups(page: Page): Promise<void> {
        try {
            // Close jobmail popup if present
            const jobmailPopup = page.locator('#jobmail_popup.show');
            if (await jobmailPopup.isVisible({ timeout: 2000 }).catch(() => false)) {
                // Try to close via X button
                const closeBtn = page.locator('#jobmail_popup .close, #jobmail_popup [data-dismiss="modal"]').first();
                if (await closeBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
                    await closeBtn.click();
                } else {
                    // Press Escape to close modal
                    await page.keyboard.press('Escape');
                }
                await page.waitForTimeout(500);
                console.log('✅ Popup closed');
            }
        } catch {
            // No popup to close
        }
    }

    /**
     * Wait for page to fully load
     */
    static async waitForPageLoad(page: Page): Promise<void> {
        await page.waitForLoadState('networkidle');
    }

    /**
     * Generate random string for test data
     */
    static generateRandomString(length: number): string {
        return Math.random().toString(36).substring(2, length + 2);
    }

    /**
     * Take screenshot with timestamp
     */
    static async takeScreenshot(page: Page, name: string): Promise<void> {
        const timestamp = new Date().toISOString().replace(/:/g, '-');
        await page.screenshot({
            path: `screenshots/${name}-${timestamp}.png`,
            fullPage: true
        });
    }

    /**
     * Wait for element with custom timeout
     */
    static async waitForElement(page: Page, selector: string, timeout: number = 10000): Promise<void> {
        await page.locator(selector).first().waitFor({ state: 'visible', timeout });
    }
}
