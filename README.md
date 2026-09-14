# Jobindex.dk E2E Test Automation Framework

[![Playwright Tests](https://github.com/Trittton/web-e2e-playwright-ts/actions/workflows/playwright.yml/badge.svg)](https://github.com/Trittton/web-e2e-playwright-ts/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.57-green)](https://playwright.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

End-to-end test automation framework for [Jobindex.dk](https://www.jobindex.dk) - Denmark's leading job search platform - using **Playwright** and **TypeScript**.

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

### View Reports

```bash
npm run report
```
