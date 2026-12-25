import { APPLE_JUICE } from '../data/catalogue';
import { expect, test } from '../fixtures';

test('a basket needs a signed-in reader', async ({ shopApi, shopper }) => {
  expect((await shopApi.getBasket(shopper.basketId)).status()).toBe(401);
  expect((await shopApi.getBasket(shopper.basketId, shopper)).status()).toBe(200);
});

/**
 * Juice Shop is insecure on purpose. These two tests describe the behaviour a
 * real shop needs and are marked as expected failures, so the defect stays
 * visible and the run turns red on the day the behaviour changes.
 * `test.fail` comes after the setup, so a broken setup is still a real failure.
 */
test.describe('known defects', () => {
  test('a shopper cannot read the basket of another shopper', async ({ shopApi, shopper }) => {
    const stranger = await shopApi.registerShopper();
    const response = await shopApi.getBasket(shopper.basketId, stranger);

    test.fail(true, 'Broken object level authorization: any signed-in user can read any basket.');
    expect(response.status()).toBe(403);
  });

  test('a negative quantity is rejected', async ({ shopApi, shopper }) => {
    const response = await shopApi.postBasketItem(shopper, APPLE_JUICE, -5);

    test.fail(true, 'The API accepts a negative quantity, which makes the order total negative.');
    expect(response.status()).toBe(400);
  });
});
