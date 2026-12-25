import { test as base, type Page } from '@playwright/test';
import { ShopApi, type Shopper } from './api/shop-api';
import { injectFault } from './faults';

interface Fixtures {
  shopApi: ShopApi;
  /** A new account with an empty basket. No test shares state with another. */
  shopper: Shopper;
  /** A page where `shopper` is already signed in, without going through the login form. */
  shopperPage: Page;
}

export const test = base.extend<Fixtures>({
  context: async ({ context, baseURL }, use) => {
    // English UI, and no welcome or cookie banner over the page under test.
    await context.addCookies(
      Object.entries({
        language: 'en',
        welcomebanner_status: 'dismiss',
        cookieconsent_status: 'dismiss',
      }).map(([name, value]) => ({ name, value, url: baseURL })),
    );
    if (process.env.FAULT) await injectFault(context, process.env.FAULT);
    await use(context);
    // A test may end while a faulty response is still on its way.
    await context.unrouteAll({ behavior: 'ignoreErrors' });
  },

  shopApi: async ({ playwright, baseURL }, use) => {
    const request = await playwright.request.newContext({ baseURL });
    await use(new ShopApi(request));
    await request.dispose();
  },

  shopper: async ({ shopApi }, use) => {
    await use(await shopApi.registerShopper());
  },

  shopperPage: async ({ context, baseURL, shopper }, use) => {
    await context.addCookies([{ name: 'token', value: shopper.token, url: baseURL }]);
    await context.addInitScript(({ token, basketId }) => {
      localStorage.setItem('token', token);
      sessionStorage.setItem('bid', String(basketId));
    }, shopper);
    const page = await context.newPage();
    await use(page);
  },
});

export { expect } from '@playwright/test';
