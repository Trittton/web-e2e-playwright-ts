import type { BrowserContext, Route } from '@playwright/test';

/**
 * Faults that can be injected between the browser and the shop, to check that
 * the suite notices them. `npm run test:faults` runs the suite once per fault.
 */
async function rewriteJson(route: Route, change: (body: any) => void): Promise<void> {
  const response = await route.fetch();
  const body = await response.json();
  change(body);
  await route.fulfill({ response, json: body });
}

export const faults: Record<string, (context: BrowserContext) => Promise<void>> = {
  'catalogue shows a wrong price': (context) =>
    context.route(/\/rest\/products\/search/, (route) =>
      rewriteJson(route, (body) => {
        body.data.find((product: any) => product.name === 'Apple Pomace').price = 8.9;
      }),
    ),

  'rejected login shows no reason': (context) =>
    context.route(/\/rest\/user\/login$/, async (route) => {
      const response = await route.fetch();
      await (response.ok()
        ? route.fulfill({ response })
        : route.fulfill({ status: response.status(), body: '' }));
    }),

  'quantity change is not saved': (context) =>
    context.route(/\/api\/BasketItems\/\d+$/, (route) =>
      route.request().method() === 'PUT'
        ? route.fulfill({ json: { status: 'success', data: {} } })
        : route.continue(),
    ),

  'delivery is not added to the total': (context) =>
    context.route(/\/api\/Deliverys\/\d+$/, (route) =>
      rewriteJson(route, (body) => (body.data.price = 0)),
    ),

  'order is missing from the history': (context) =>
    context.route(/\/rest\/order-history$/, (route) =>
      rewriteJson(route, (body) => (body.data = [])),
    ),
};

export async function injectFault(context: BrowserContext, name: string): Promise<void> {
  const inject = faults[name];
  if (!inject) {
    throw new Error(`Unknown FAULT "${name}". Known faults: ${Object.keys(faults).join(', ')}`);
  }
  await inject(context);
}
