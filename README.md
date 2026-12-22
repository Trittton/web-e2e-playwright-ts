# Jobindex.dk E2E Test Automation Framework

[![Playwright Tests](https://github.com/Trittton/web-e2e-playwright-ts/actions/workflows/playwright.yml/badge.svg)](https://github.com/Trittton/web-e2e-playwright-ts/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.57-green)](https://playwright.dev/)
[![Live Report](https://img.shields.io/badge/Report-Live-brightgreen)](https://trittton.github.io/web-e2e-playwright-ts/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

End-to-end test automation framework for [Jobindex.dk](https://www.jobindex.dk) - Denmark's leading job search platform - using **Playwright** and **TypeScript**.

## Live Test Report

View the latest automated test results: [**Live Dashboard**](https://trittton.github.io/web-e2e-playwright-ts/)

*Reports auto-update on every push to main*

---

## Overview

### Why This Framework?

Automated E2E testing ensures critical user journeys work correctly across browsers:
- **Regression Prevention**: Catch breaking changes before production
- **Cross-Browser Validation**: Verify functionality across Chrome, Firefox, Safari, and mobile
- **Documentation**: Tests serve as living documentation of expected behavior

### Target Application

**Jobindex.dk** - Denmark's largest job portal with millions of job listings.
- **URL**: https://www.jobindex.dk
- **Type**: Server-rendered pages with dynamic elements
- **Features Tested**: Search, filters, job details, navigation, pagination

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Test Layer                                │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │
│  │ Job Search   │ │   Filters    │ │  Navigation  │  ...        │
│  │   Tests      │ │    Tests     │ │    Tests     │             │
│  └──────────────┘ └──────────────┘ └──────────────┘             │
├─────────────────────────────────────────────────────────────────┤
│                      Page Object Layer                           │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │
│  │  HomePage    │ │SearchResults │ │ JobDetails   │             │
│  │              │ │    Page      │ │    Page      │             │
│  └──────────────┘ └──────────────┘ └──────────────┘             │
│                         ▲                                        │
│                    ┌────┴────┐                                   │
│                    │BasePage │                                   │
│                    └─────────┘                                   │
├─────────────────────────────────────────────────────────────────┤
│                      Utilities Layer                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │
│  │  Constants   │ │   Helpers    │ │   Fixtures   │             │
│  │  (Selectors) │ │  (Utilities) │ │   (Setup)    │             │
│  └──────────────┘ └──────────────┘ └──────────────┘             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Test Metrics

| Metric | Value |
|--------|-------|
| **Total Tests** | 31 unique scenarios |
| **Browser Coverage** | 4 (Chromium, Firefox, WebKit, Mobile) |
| **Total Executions** | 124 (31 × 4 browsers) |
| **Test Tags** | `@smoke`, `@regression`, `@e2e` |
| **CI Execution** | On every push/PR |

---

## Technology Stack

| Component | Technology |
|-----------|------------|
| **Test Framework** | Playwright 1.57 |
| **Language** | TypeScript 5.9 (strict mode) |
| **Pattern** | Page Object Model |
| **CI/CD** | GitHub Actions |
| **Reporting** | HTML Dashboard + Chart.js |
| **Containerization** | Docker + Docker Compose |
| **Code Quality** | ESLint + Prettier |

---

## Quick Start

### Prerequisites

- **Node.js** 18+ (20 LTS recommended)
- **npm** 9+

### Installation

```bash
# Clone repository
git clone https://github.com/Trittton/web-e2e-playwright-ts.git
cd web-e2e-playwright-ts

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Verify installation
npm test
```

---

## Usage

### Run All Tests

```bash
npm test
```

### Run by Browser

```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:mobile
```

### Run by Tag

```bash
npm run test:smoke       # Core functionality
npm run test:regression  # Extended coverage
npm run test:e2e         # Full user journeys
```

### Interactive Mode

```bash
npm run test:ui      # Playwright UI mode
npm run test:headed  # Visible browser
npm run test:debug   # Step-by-step debugging
```

### View Reports

```bash
npm run report
```

---

## Repository Structure

```
/
├── .github/workflows/
│   └── playwright.yml         # CI/CD pipeline
├── src/
│   ├── tests/                 # Test specifications
│   │   ├── 01-job-search.spec.ts
│   │   ├── 02-filters.spec.ts
│   │   ├── 03-navigation.spec.ts
│   │   ├── 04-pagination.spec.ts
│   │   └── 05-e2e-journey.spec.ts
│   ├── pages/                 # Page Object classes
│   │   ├── BasePage.ts
│   │   ├── HomePage.ts
│   │   ├── SearchResultsPage.ts
│   │   └── JobDetailsPage.ts
│   ├── fixtures/              # Custom test fixtures
│   │   └── test-fixtures.ts
│   └── utils/                 # Utilities
│       ├── constants.ts       # Selectors & config
│       └── helpers.ts         # Helper functions
├── scripts/
│   └── generate-report.js     # Dashboard generator
├── test-data/
│   └── search-keywords.json   # Test data
└── playwright.config.ts       # Playwright configuration
```

---

## Test Coverage

| Test Suite | Tests | Description |
|------------|-------|-------------|
| **Job Search** | 11 | Keyword search, URL parameters, edge cases (special chars, Danish chars, empty search) |
| **Filters & Results** | 10 | Results validation, job preview details, company names |
| **Navigation** | 4 | Job details page, back navigation, external links |
| **Pagination** | 4 | Page controls, context preservation, results continuity |
| **E2E Journey** | 2 | Complete user flows from search to job details |

### Test Scenarios

```
Job Search
├── Basic keyword search
├── Search with Danish characters (æøå)
├── Search with special characters
├── Empty search handling
├── Long query handling
├── URL parameter verification
└── Search form visibility

Filters & Results
├── Results count display
├── Job title extraction
├── Company name extraction
├── Job preview details
└── Filter application

Navigation
├── Job details from listing
├── Back navigation
├── External job links
└── New tab handling

Pagination
├── Next/previous page
├── Page number display
├── Results count per page
└── Context preservation
```

---

## Page Object API

### HomePage

| Method | Description |
|--------|-------------|
| `goto()` | Navigate to homepage |
| `search(keyword)` | Perform job search |
| `searchWithLocation(keyword, location)` | Search with location filter |
| `isSearchFormVisible()` | Verify search form exists |
| `acceptCookies()` | Handle cookie consent |

### SearchResultsPage

| Method | Description |
|--------|-------------|
| `getJobCount()` | Get total job count |
| `getJobTitles()` | Extract all visible job titles |
| `getCompanyNames()` | Extract company names |
| `clickFirstJob()` | Navigate to first job listing |
| `hasPagination()` | Check if pagination exists |
| `goToNextPage()` | Navigate to next page |

### JobDetailsPage

| Method | Description |
|--------|-------------|
| `getJobTitle()` | Get job title (handles external sites) |
| `getCompanyName()` | Get company name |
| `isJobDetailsVisible()` | Verify page loaded |

---

## Configuration

### Environment Variables

Copy `.env.example` to `.env`:

```bash
BASE_URL=https://www.jobindex.dk
```

### Playwright Config

Key settings in `playwright.config.ts`:

| Setting | Local | CI |
|---------|-------|-----|
| **Timeout** | 30s | 30s |
| **Retries** | 0 | 1 |
| **Workers** | 4 | 1 |
| **Browsers** | 4 | 1 (Chromium) |
| **Screenshots** | On failure | On failure |
| **Traces** | On first retry | On first retry |

---

## Docker

Run tests in containerized environment:

```bash
# Run all tests
docker-compose up playwright-tests

# Run smoke tests only
docker-compose up smoke-tests

# Run with UI mode
docker-compose up ui-tests
```

Build and run manually:

```bash
docker build -t jobindex-e2e-tests .
docker run --rm -v $(pwd)/playwright-report:/app/playwright-report jobindex-e2e-tests
```

---

## CI/CD

### GitHub Actions Workflow

Tests run automatically on:
- Every push to `main`
- Every pull request
- Manual trigger via `workflow_dispatch`

### Pipeline Steps

1. **Setup**: Node.js 20, install dependencies
2. **Install**: Playwright browsers with system deps
3. **Execute**: Run tests with JSON reporter
4. **Generate**: Create HTML dashboard
5. **Deploy**: Publish to GitHub Pages
6. **Archive**: Upload artifacts (30-day retention)

### Artifacts

- HTML Dashboard (`gh-pages/index.html`)
- Detailed Playwright Report (`playwright-report/`)
- Test Results JSON (`test-results/results.json`)

---

## Troubleshooting

### Tests Fail on Search

The website has two search implementations. Our selectors handle both:
- **Modern Search**: Uses placeholder/aria-label selectors
- **Traditional Search**: Uses `name="qs"` selector

### Timeout Errors

```bash
# Increase timeout for slow connections
npx playwright test --timeout 60000
```

### View Failed Test Details

```bash
# Show trace for failed test
npx playwright show-trace test-results/[test-name]/trace.zip

# Run in debug mode
npm run test:debug
```

### Selector Issues

```bash
# Use codegen to find current selectors
npm run codegen
```

---

## Advanced Features

### Adaptive Selectors

The framework uses multiple fallback selectors for reliability:

```typescript
// Example from constants.ts
SEARCH_INPUT: 'input[placeholder*="Hvilket job"], input[aria-label*="Hvilket job"], input.jobsearch-frontpage__input--general, input[name="qs"]'
```

### Multi-Strategy Extraction

JobDetailsPage uses 5 strategies to extract job titles, handling both internal pages and external career sites.

### Retry Logic

- Automatic retry on CI (1 attempt)
- Trace capture on first retry for debugging
- Screenshot capture on all failures

---

## References

- [Playwright Documentation](https://playwright.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Page Object Model Pattern](https://playwright.dev/docs/pom)
- [GitHub Actions](https://docs.github.com/en/actions)

