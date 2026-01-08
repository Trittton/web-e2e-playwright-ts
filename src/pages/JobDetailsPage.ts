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
     * Get job title - tries multiple strategies
     * Works for both internal jobindex pages and external company career sites
     */
    async getJobTitle(): Promise<string> {
        try {
            // Wait for page to fully load
            await this.page.waitForLoadState('domcontentloaded');
            await this.page.waitForLoadState('networkidle').catch(() => {});

            const url = this.page.url();
            const isExternalSite = !url.includes('jobindex.dk');

            // For external sites, wait a bit longer for dynamic content
            if (isExternalSite) {
                await this.page.waitForTimeout(2000);
            }

            // Strategy 1: Use article h1 (jobindex internal pages)
            const articleH1 = this.page.locator('article h1').first();
            if (await articleH1.isVisible({ timeout: 3000 }).catch(() => false)) {
                const text = await articleH1.textContent();
                if (text?.trim()) return text.trim();
            }

            // Strategy 2: Use any h1 on page
            const h1 = this.page.locator('h1').first();
            if (await h1.isVisible({ timeout: 3000 }).catch(() => false)) {
                const text = await h1.textContent();
                if (text?.trim()) return text.trim();
            }

            // Strategy 3: Get heading role
            const heading = this.page.getByRole('heading', { level: 1 }).first();
            if (await heading.isVisible({ timeout: 3000 }).catch(() => false)) {
                const text = await heading.textContent();
                if (text?.trim()) return text.trim();
            }

            // Strategy 4: For external sites, try page title or meta title
            if (isExternalSite) {
                const pageTitle = await this.page.title();
                if (pageTitle?.trim()) {
                    // Clean up common suffixes like "| Company Name" or "- Careers"
                    const cleanTitle = pageTitle.split(/[|\-–]/)[0].trim();
                    if (cleanTitle) return cleanTitle;
                }
            }

            // Strategy 5: Try h2 as fallback (some sites use h2 for job title)
            const h2 = this.page.locator('h2').first();
            if (await h2.isVisible({ timeout: 2000 }).catch(() => false)) {
                const text = await h2.textContent();
                if (text?.trim()) return text.trim();
            }

            return '';
        } catch {
            return '';
        }
    }

    /**
     * Get company name - tries multiple strategies
     */
    async getCompanyName(): Promise<string> {
        try {
            await this.page.waitForLoadState('domcontentloaded');

            // Strategy 1: Link in article header
            const companyLink = this.page.locator('article header a').first();
            if (await companyLink.isVisible({ timeout: 2000 }).catch(() => false)) {
                const text = await companyLink.textContent();
                if (text) return text.trim();
            }

            // Strategy 2: Look for company in telefonbog link
            const telefonbogLink = this.page.locator('a[href*="/telefonbog/"]').first();
            if (await telefonbogLink.isVisible({ timeout: 2000 }).catch(() => false)) {
                const text = await telefonbogLink.textContent();
                if (text) return text.trim();
            }

            return '';
        } catch {
            return '';
        }
    }

    /**
     * Get job description
     */
    async getJobDescription(): Promise<string> {
        try {
            const section = this.page.locator('article section').first();
            if (await section.isVisible({ timeout: 3000 }).catch(() => false)) {
                const text = await section.textContent();
                if (text) return text.trim().substring(0, 500); // First 500 chars
            }
            return '';
        } catch {
            return '';
        }
    }

    /**
     * Check if job details are visible - more robust check
     * Works for both internal jobindex pages and external company sites
     */
    async isJobDetailsVisible(): Promise<boolean> {
        try {
            await this.page.waitForLoadState('domcontentloaded');

            const url = this.page.url();

            // Check if we're on an internal job detail page
            const isInternalJobUrl = url.includes('/vis/') || url.includes('/jobannonce/');

            // Check if we navigated to an external site (not jobindex.dk)
            const isExternalSite = !url.includes('jobindex.dk');

            // Check if we're still on search results
            const onSearchPage = url.includes('/jobsoegning');

            // Check if article with job content exists (internal pages)
            const hasArticle = await this.page.locator('article').first()
                .isVisible({ timeout: 3000 })
                .catch(() => false);

            // Check if h1 exists (most pages have job title as h1)
            const hasH1 = await this.page.locator('h1').first()
                .isVisible({ timeout: 3000 })
                .catch(() => false);

            // Return true if:
            // 1. We're on an internal job URL, OR
            // 2. We navigated to an external site (successfully clicked job link), OR
            // 3. We have article or h1 content
            return isInternalJobUrl || isExternalSite || (!onSearchPage && (hasArticle || hasH1));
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
