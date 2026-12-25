import { APPLE_JUICE, APPLE_POMACE, money, PINEAPPLE_JUICE } from '../data/catalogue';
import { expect, test } from '../fixtures';
import { CataloguePage } from '../pages/catalogue-page';

test('search shows exactly the matching products with their prices', async ({ page }) => {
  const catalogue = new CataloguePage(page);
  const expected = [APPLE_JUICE, APPLE_POMACE, PINEAPPLE_JUICE];

  await catalogue.open();
  await catalogue.search('apple');

  await expect(catalogue.products).toHaveCount(expected.length);
  for (const { name, priceCents } of expected) {
    await expect(catalogue.product(name)).toContainText(money(priceCents));
  }
});

test('search without a match says so and lists nothing', async ({ page }) => {
  const catalogue = new CataloguePage(page);

  await catalogue.open();
  await expect(catalogue.products).not.toHaveCount(0);
  await catalogue.search('no such product');

  await expect(catalogue.noResults).toBeVisible();
  await expect(catalogue.products).toHaveCount(0);
});
