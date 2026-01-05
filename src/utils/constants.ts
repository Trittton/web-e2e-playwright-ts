export const TIMEOUTS = {
    SHORT: 5000,
    MEDIUM: 10000,
    LONG: 30000,
};

export const SELECTORS = {
    // Cookie consent
    COOKIE_ACCEPT: 'button:has-text("Accepter alle")',

    // Homepage - Modern Search (default) and Traditional Search fallbacks
    SEARCH_INPUT: 'input[placeholder*="Hvilket job leder du efter"], input[aria-label*="Hvilket job leder du efter"], input.jobsearch-frontpage__input--general, input[name="qs"]',
    LOCATION_INPUT: 'input[placeholder*="Hvor vil du arbejde"], input[aria-label*="Hvor vil du arbejde"], input.jobsearch-frontpage__input--geo, input[name="l"]',
    SEARCH_BUTTON: 'button[type="submit"]:has-text("Søg"), button.btn-primary:has-text("Søg"), form button[type="submit"]',
    AUTOCOMPLETE_DROPDOWN: '.autocomplete-suggestions, [role="listbox"], .ui-autocomplete',
    AUTOCOMPLETE_ITEM: '.autocomplete-suggestion, [role="option"], .ui-menu-item',

    // Search Results
    JOB_LISTING: '.jix_robotjob, .PaidJob',
    JOB_TITLE: 'h4 a, .jobTitle',
    JOB_COMPANY: '.jix_robotjob-company a, .PaidJob a[href*="/telefonbog/"]',
    JOB_LOCATION: '.jix_robotjob-location, .PaidJob .location',
    FILTER_REGION: '[data-filter="region"]',
    FILTER_JOB_TYPE: '[data-filter="jobtype"], .filter-jobtype',
    FILTER_PUBLISH_DATE: '[data-filter="publishdate"]',
    PAGINATION_NEXT: 'a:has-text("Næste")',
    PAGINATION_PREV: 'a:has-text("Forrige")',
    RESULTS_COUNT: '.jix_searchresultheader',
    NO_RESULTS: '.jix-search-noresults, .no-results',

    // Job Details (on job detail page)
    JOB_DETAIL_TITLE: 'article h1, [role="heading"][aria-level="1"]',
    COMPANY_NAME: 'article a[href*="/telefonbog/"], article header a',
    JOB_DESCRIPTION: 'article section',
    JOB_DETAIL_ARTICLE: 'article',
    APPLY_BUTTON: 'a:has-text("Ansøg"), button:has-text("Ansøg")',
};

export const TEST_DATA = {
    SEARCH_KEYWORDS: ['QA Automation', 'Software Tester', 'Test Engineer', 'Developer'],
    REGIONS: ['Hovedstaden', 'Midtjylland', 'Syddanmark'],
    CATEGORIES: ['IT', 'Engineering', 'Finance'],
    LOCATIONS: {
        COPENHAGEN: 'København',
        AARHUS: 'Aarhus',
        ODENSE: 'Odense',
        AALBORG: 'Aalborg',
    },
    JOB_TYPES: {
        FULL_TIME: 'Fuldtid',
        PART_TIME: 'Deltid',
        STUDENT: 'Studiejob',
    },
};

export const URLS = {
    HOME: '/',
    SEARCH: '/jobsoegning',
    ADVANCED_SEARCH: '/?adv=1',
};
