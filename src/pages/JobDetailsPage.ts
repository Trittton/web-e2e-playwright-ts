import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { SELECTORS } from '../utils/constants';

export class JobDetailsPage extends BasePage {
    private jobTitle: Locator;
    private companyName: Locator;
    private jobDescription: Locator;

    constructor(page: Page) {
        super(page);
        this.jobTitle = page.locator(SELECTORS.JOB_DETAIL_TITLE);
        this.companyName = page.locator(SELECTORS.COMPANY_NAME);
        this.jobDescription = page.locator(SELECTORS.JOB_DESCRIPTION);
    }

    /**
     * Get job title from detail page
     */
    async getJobTitle(): Promise<string> {
        try {
            const title = await this.jobTitle.textContent();
            return title?.trim() || '';
        } catch {
            return '';
        }
    }

    /**
     * Get company name
     */
    async getCompanyName(): Promise<string> {
        try {
            const name = await this.companyName.textContent();
            return name?.trim() || '';
        } catch {
            return '';
        }
    }

    /**
     * Get job description
     */
    async getJobDescription(): Promise<string> {
        try {
            const text = await this.jobDescription.textContent();
            return text?.trim().substring(0, 500) || '';
        } catch {
            return '';
        }
    }

    /**
     * Check if job details are visible
     */
    async isJobDetailsVisible(): Promise<boolean> {
        try {
            return await this.jobTitle.isVisible({ timeout: 5000 });
        } catch {
            return false;
        }
    }

    /**
     * Check if page contains specific text
     */
    async containsText(text: string): Promise<boolean> {
        const content = await this.page.content();
        return content.includes(text);
    }
}
