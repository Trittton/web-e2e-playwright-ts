# End-to-end tests for a web shop

[![Playwright Tests](https://github.com/Trittton/web-e2e-playwright-ts/actions/workflows/playwright.yml/badge.svg)](https://github.com/Trittton/web-e2e-playwright-ts/actions/workflows/playwright.yml)

Playwright and TypeScript tests for the parts of a shop that cost money when they break: signing in, finding a product, the basket, and paying the right total. They run in Chromium, Firefox and WebKit against [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/) 20.5.0, started fresh for every CI run.

**[Latest report](https://trittton.github.io/web-e2e-playwright-ts/)** (published after every run on `main`, including failed ones)

[Earlier Jobindex.dk suite](https://github.com/Trittton/web-e2e-playwright-ts/tree/28a63d447f1847e9ab4a6f763083148e87df1513) · Search, filters and pagination

## What is covered

| Area     | Checks                                                                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account  | Registration and first login, a wrong password, logging out                                                                                             |
| Search   | The exact set of matching products and their prices, and a search without a match                                                                       |
| Basket   | Adding from the catalogue, changing a quantity, removing the last product                                                                               |
| Checkout | The total for each delivery option, plus a paid order that is stored with the right total, appears in the history and leaves the basket empty           |
| Access   | A basket needs a signed-in reader. Two known defects are kept as expected failures: reading another shopper's basket, and accepting a negative quantity |

A full run produces 39 results. Each of the 12 browser tests runs in three engines, and the 3 API tests run once. Two API tests document known failures.

## Do the tests notice a broken shop?

A green suite proves little if it would also be green on a broken application. `npm run test:faults` puts a fault between the browser and the server, runs the suite, and compares the tests that failed with the tests that should have failed:

```text
caught  catalogue shows a wrong price
          failed: search shows exactly the matching products with their prices
caught  rejected login shows no reason
          failed: a wrong password is rejected with a reason
caught  quantity change is not saved
          failed: changing the quantity updates the total and is saved
caught  delivery is not added to the total
          failed: the review adds One Day Delivery to the total
          failed: the review adds Fast Delivery to the total
caught  order is missing from the history
          failed: a paid order is stored, shown in the history and leaves the basket empty

5 of 5 faults caught by the right tests
```

A fault that nobody notices fails the check, and so does a test that fails for an unrelated reason. CI runs this next to the normal suite.

## Failure triage in CI

CI passes the Playwright JSON results to [AI Test Failure Investigator](https://github.com/Trittton/ai-test-failure-investigator), pinned to the commit of v1.6.0. It groups failures by likely cause and writes a summary on the run page. Failed or flaky tests still fail the build.

- **Ordinary CI.** Pull requests and the ordinary test job in manual runs use offline rules. A green run has nothing to diagnose. After a failed push to `main`, the job tries to start a small model (Qwen2.5 1.5B) on the runner's CPU and asks it instead. If the model does not start or does not answer, the action falls back to the rules and names the reason. Inference runs locally without an API key.
- **Controlled fault (manual).** Start the workflow by hand with `triage_demo` ticked. A separate job runs one Chromium checkout test with the `delivery is not added to the total` fault injected, accepts the red result only if exactly that one test failed, and asks the local model for a diagnosis. The job fails if the answer came from the rules instead of the model. The injected failure is kept separate from normal test results.

The diagnosis is a run artifact (`investigator-report`, or `investigator-report-triage-demo`) holding `report.md` and `report.json`. The raw JSON results are not uploaded, and none of these files reach the public report. A run with `triage_demo` ticked does not publish a report at all.

In [the first run](https://github.com/Trittton/web-e2e-playwright-ts/actions/runs/51989614779), all 39 ordinary checks passed. In the separate demonstration, the test expected a delivery fee of 0.99¤ and the review showed 0.00¤. In [a second run](https://github.com/Trittton/web-e2e-playwright-ts/actions/runs/51990155065), the error also included the 0.99¤ shown when selecting delivery. The model blamed the test both times. The [controlled change](src/faults.ts) actually replaced the delivery price in a response. These runs show why the diagnosis needs to be checked against the evidence.

## Run it

You need Node 20 or newer and Docker.

```bash
npm ci
npx playwright install
npm run shop            # Juice Shop on http://localhost:3000
npm test                # all browsers
npm run test:chromium   # one browser, faster
npm run test:faults
npm run report          # open the last HTML report
npm run shop:stop
```

Set `BASE_URL` to use a shop on another address. Point it only at an instance you run yourself.

## Design decisions

**State comes from the API, behaviour is tested in the browser.** Each test registers its own shopper over HTTP and starts with a known basket. Only the login tests use the login form. Tests share no accounts, so they can run in parallel.

**Expected prices are written in the test data.** If a test read them from the API, a wrong price would agree with itself. After payment the test also reads the order back from the server, because the screen can be right while the stored order is wrong.

**The environment is checked first.** The setup step waits for the shop, compares its version, and checks the stock. Juice Shop starts with a random 30 to 99 pieces per product and never restocks, so a shop left running for a long time would otherwise fail in the basket tests for no visible reason.

**A flaky test fails the build.** CI retries once to record a trace, but a test that passes only on the second attempt still counts as a failure. There are no fixed waits.

## Why the target changed

The earlier Jobindex.dk suite relied on changing job listings and a public site. An outage could break every test. The old workflow also let the build pass when the test step failed.

Running a fixed version locally lets me assert exact prices, control the initial state and inject faults. CI now preserves the report when a test fails and propagates the failure to the build.

## Limits

- Juice Shop is a training application. The suite shows an approach; it is not evidence about a production shop.
- Mobile layouts, accessibility and visual appearance are not tested.
- The basket's icon buttons have no accessible name, so the page object finds them by position. In a product I would report that as an accessibility defect.
