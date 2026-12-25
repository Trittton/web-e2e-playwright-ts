import { type APIRequestContext, type FullConfig, request } from '@playwright/test';
import { ShopApi } from './api/shop-api';
import { APPLE_JUICE, APPLE_POMACE } from './data/catalogue';

const EXPECTED_VERSION = '20.5.0';
const STARTUP_TIMEOUT_MS = 60_000;

// The shop starts with 30 to 99 pieces of each product and never restocks.
// One paid order per browser uses two juices and one pomace.
const MIN_STOCK = 10;

/**
 * Checks the test environment once, so that a missing shop, a different version
 * or an empty warehouse is reported by name instead of as a list of broken tests.
 */
export default async function globalSetup(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0]?.use.baseURL;
  const api = await request.newContext({ baseURL });
  try {
    const version = await waitForVersion(api, baseURL);
    if (version !== EXPECTED_VERSION) {
      throw new Error(
        `Juice Shop ${version} is running at ${baseURL}; the test data matches ${EXPECTED_VERSION}.`,
      );
    }
    const stock = await new ShopApi(api).stock();
    for (const { id, name } of [APPLE_JUICE, APPLE_POMACE]) {
      const left = stock.get(id) ?? 0;
      if (left < MIN_STOCK) {
        throw new Error(`Only ${left} of "${name}" left in stock. Restart the shop to refill it.`);
      }
    }
  } finally {
    await api.dispose();
  }
}

async function waitForVersion(api: APIRequestContext, baseURL?: string): Promise<string> {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const response = await api.get('/rest/admin/application-version').catch(() => undefined);
    if (response?.ok()) return ((await response.json()) as { version: string }).version;
    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }
  throw new Error(`Juice Shop did not answer at ${baseURL}. Start it with "npm run shop".`);
}
