import { APPLE_JUICE, APPLE_POMACE, money } from '../data/catalogue';
import { expect, test } from '../fixtures';
import { BasketPage } from '../pages/basket-page';
import { CataloguePage } from '../pages/catalogue-page';

test('a product added from the catalogue reaches the basket', async ({
  shopperPage: page,
  shopApi,
  shopper,
}) => {
  const catalogue = new CataloguePage(page);
  const basket = new BasketPage(page);

  await catalogue.open();
  await catalogue.addToBasket(APPLE_JUICE.name);
  await expect(page.getByText(`Placed ${APPLE_JUICE.name} into basket.`)).toBeVisible();

  await catalogue.basketButton.click();
  await expect(basket.quantity(APPLE_JUICE.name)).toHaveText(/^\s*1\s*$/);
  await expect(basket.total).toContainText(money(APPLE_JUICE.priceCents));
  expect(await shopApi.basketLines(shopper)).toEqual([{ name: APPLE_JUICE.name, quantity: 1 }]);
});

test('changing the quantity updates the total and is saved', async ({
  shopperPage: page,
  shopApi,
  shopper,
}) => {
  await shopApi.addToBasket(shopper, APPLE_JUICE, 1);
  await shopApi.addToBasket(shopper, APPLE_POMACE, 1);
  const basket = new BasketPage(page);

  await basket.open();
  await expect(basket.total).toContainText(money(APPLE_JUICE.priceCents + APPLE_POMACE.priceCents));
  await basket.increase(APPLE_JUICE.name);

  await expect(basket.quantity(APPLE_JUICE.name)).toHaveText(/^\s*2\s*$/);
  await expect(basket.total).toContainText(
    money(2 * APPLE_JUICE.priceCents + APPLE_POMACE.priceCents),
  );
  expect(await shopApi.basketLines(shopper)).toContainEqual({
    name: APPLE_JUICE.name,
    quantity: 2,
  });
});

test('removing the last product blocks the checkout', async ({
  shopperPage: page,
  shopApi,
  shopper,
}) => {
  await shopApi.addToBasket(shopper, APPLE_JUICE, 1);
  const basket = new BasketPage(page);

  await basket.open();
  await expect(basket.checkoutButton).toBeEnabled();
  await basket.remove(APPLE_JUICE.name);

  await expect(basket.line(APPLE_JUICE.name)).toHaveCount(0);
  await expect(basket.checkoutButton).toBeDisabled();
  expect(await shopApi.basketLines(shopper)).toEqual([]);
});
