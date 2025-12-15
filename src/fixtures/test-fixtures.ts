import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { JobDetailsPage } from '../pages/JobDetailsPage';

type PageFixtures = {
    homePage: HomePage;
    searchResultsPage: SearchResultsPage;
    jobDetailsPage: JobDetailsPage;
};

export const test = base.extend<PageFixtures>({
    homePage: async ({ page }, use) => {
        const homePage = new HomePage(page);
        await use(homePage);
    },

    searchResultsPage: async ({ page }, use) => {
        const searchResultsPage = new SearchResultsPage(page);
        await use(searchResultsPage);
    },

    jobDetailsPage: async ({ page }, use) => {
        const jobDetailsPage = new JobDetailsPage(page);
        await use(jobDetailsPage);
    },
});

export { expect } from '@playwright/test';
